<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SalesInvoice;
use App\Models\Customer;
use App\Models\Notification;
use App\Mail\SalesInvoiceMail;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Mail;
use App\Models\PurchaseInvoice;
use App\Models\BusinessProfile;
use App\Models\PurchaseInvoiceItem;
use App\Models\Inventory;
use Illuminate\Support\Facades\DB;


class NotificationController extends Controller
{
public function send(Request $request)
{
    $request->validate([
        'invoice_id' => 'required|uuid|exists:sales_invoices,invoice_id'
    ]);

    DB::beginTransaction();

    try {

        $invoice = SalesInvoice::where('invoice_id', $request->invoice_id)
            ->with('items.inventory')
            ->first();

        if (!$invoice) {
            return response()->json([
                'status'  => false,
                'message' => 'Invoice not found'
            ], 404);
        }

        $customer = Customer::where('customer_id', $invoice->customer_id)->first();

        $matchedBusiness = null;

        if ($customer && $customer->gstin) {
            $matchedBusiness = BusinessProfile::where('gstin', $customer->gstin)->where('verified', 1)->first();
        }


        if ($matchedBusiness) {

            $purchaseInvoice = PurchaseInvoice::where(
                'linked_sales_invoice_id',
                $invoice->invoice_id
            )->first();

            if ($purchaseInvoice) {

                // UPDATE EXISTING
                $purchaseInvoice->update([
                    'invoice_date'       => $invoice->invoice_date,
                    'due_date'           => $invoice->due_date,
                    'credit_period_days' => $invoice->credit_period_days,
                    'seller_info'        => $invoice->seller_info,
                    'buyer_info'         => $invoice->buyer_info,
                    'subtotal'           => $invoice->subtotal,
                    'tax_amount'         => $invoice->tax_amount,
                    'total_amount'       => $invoice->total_amount,
                    'current_status'     => 'RECEIVED',
                    'received_at'        => now(),
                ]);

                PurchaseInvoiceItem::where(
                    'purchase_invoice_id',
                    $purchaseInvoice->purchase_invoice_id
                )->delete();

            } else {

                // CREATE NEW
                $purchaseInvoice = PurchaseInvoice::create([
                    'purchase_invoice_number' => 'PUR-' . strtoupper(Str::random(8)),
                    'buyer_business_id'       => $matchedBusiness->business_id,
                    'seller_customer_id'      => $invoice->customer_id,
                    'linked_sales_invoice_id' => $invoice->invoice_id,
                    'source_platform'         => 'BIZHUBINDIA',
                    'invoice_date'            => $invoice->invoice_date,
                    'due_date'                => $invoice->due_date,
                    'credit_period_days'      => $invoice->credit_period_days,
                    'seller_info'             => $invoice->seller_info,
                    'buyer_info'              => $invoice->buyer_info,
                    'subtotal'                => $invoice->subtotal,
                    'tax_amount'              => $invoice->tax_amount,
                    'total_amount'            => $invoice->total_amount,
                    'paid_amount'             => 0,
                    'payment_status'          => 'UNPAID',
                    'current_status'          => 'RECEIVED',
                    'inventory_posted'        => false,
                    'received_at'             => now(),
                ]);
            }



            foreach ($invoice->items as $item) {

                $inventoryItem = Inventory::where('business_id', $matchedBusiness->business_id)
                    ->where('item_name', $item->inventory->item_name)
                    ->first();

                if (!$inventoryItem) {
                    $inventoryItem = Inventory::create([
                        'inventory_id'    => Str::uuid(),
                        'business_id'     => $matchedBusiness->business_id,
                        'item_name'       => $item->inventory->item_name,
                        'hsn_code'        => $item->inventory->hsn_code ?? null,
                        'unit_price'      => $item->unit_price,
                        'igst_rate'       => $item->inventory->igst_rate ?? null,
                        'cgst_rate'       => $item->inventory->cgst_rate ?? null,
                        'sgst_rate'       => $item->inventory->sgst_rate ?? null,
                        'unit_of_measure' => $item->inventory->unit_of_measure ?? null,
                    ]);
                }

                PurchaseInvoiceItem::create([
                    'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
                    'inventory_id'        => $inventoryItem->inventory_id,
                    'item_name'           => $item->inventory->item_name,
                    'hsn_code'            => $item->inventory->hsn_code ?? null,
                    'quantity'            => $item->quantity,
                    'unit_price'          => $item->unit_price,
                    'discount_type'       => $item->discount_type ? strtoupper($item->discount_type) : null,
                    'discount_value'      => $item->discount_amount ?? null,
                    'tax_type'            => $item->tax_type,
                    'igst_amount'         => $item->igst_amount,
                    'cgst_amount'         => $item->cgst_amount,
                    'sgst_amount'         => $item->sgst_amount,
                    'total_amount'        => $item->total_amount,
                    'created_at'          => now(),
                ]);
            }


            DB::table('purchase_invoice_lifecycle')->insert([
                'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
                'status_tag'          => 'RECEIVED',
                'action_by'           => 'SYSTEM',
                'remarks'             => $purchaseInvoice->wasRecentlyCreated
                                            ? 'Invoice received from seller'
                                            : 'Invoice updated from seller',
                'metadata'            => json_encode([
                    'linked_sales_invoice_id' => $invoice->invoice_id,
                    'invoice_number'          => $invoice->invoice_number,
                ]),
                'created_at'          => now(),
            ]);



            $invoice->update([
                'current_status' => 'SENT',
                'invoice_locked' => true,
            ]);



            DB::table('sales_invoice_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'invoice_id'   => $invoice->invoice_id,
                'status_tag'   => 'SENT',
                'action_by_id' => 'SYSTEM',
                'remarks'      => 'Invoice sent to internal buyer',
                'metadata'     => json_encode([
                    'channel' => 'IN_APP',
                ]),
                'created_at'   => now(),
            ]);

            DB::commit();

            return response()->json([
                'status'           => true,
                'message'          => 'Invoice synced with purchase, lifecycle updated',
                'purchase_invoice' => $purchaseInvoice,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | CASE 2 → External Buyer (Email)
        |--------------------------------------------------------------------------
        */

        $buyerEmail = $invoice->buyer_info['email'] ?? null;

        if (!$buyerEmail) {
            return response()->json([
                'status'  => false,
                'message' => 'Buyer email not found'
            ], 400);
        }

        Mail::to($buyerEmail)->send(new SalesInvoiceMail($invoice));

        $invoice->update([
            'current_status' => 'SENT',
            'invoice_locked' => true,
        ]);

        DB::table('sales_invoice_lifecycles')->insert([
            'lifecycle_id' => Str::uuid(),
            'invoice_id'   => $invoice->invoice_id,
            'status_tag'   => 'SENT',
            'action_by_id' => 'SYSTEM',
            'remarks'      => 'Invoice sent via email to external buyer',
            'metadata'     => json_encode([
                'channel' => 'EMAIL',
                'email'   => $buyerEmail,
            ]),
            'created_at'   => now(),
        ]);

        DB::commit();

        return response()->json([
            'status'  => true,
            'message' => 'Email sent, status updated, lifecycle logged',
        ]);

    } catch (\Exception $e) {

        DB::rollBack();

        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage(),
        ], 500);
    }
}
public function updateStatus(Request $request)
{
    $request->validate([
        'purchase_invoice_id' => 'required|exists:purchase_invoices,purchase_invoice_id',
        'current_status'              => 'required|in:ACCEPTED,REJECTED,RETURNED',
        'rejection_reason' => 'required_if:current_status,REJECTED,RETURNED|nullable|string|max:500',
    ]);

    // 1. Purchase Invoice fetch karo
    $purchaseInvoice = PurchaseInvoice::where('purchase_invoice_id', $request->purchase_invoice_id)->first();

    if (!$purchaseInvoice) {
        return response()->json([
            'status'  => false,
            'message' => 'Purchase invoice not found'
        ], 404);
    }

    // Already processed check
    if (in_array($purchaseInvoice->current_status, ['ACCEPTED', 'REJECTED', 'RETURNED'])) {
        return response()->json([
            'status'  => false,
            'message' => "Invoice already {$purchaseInvoice->current_status}, cannot update again."
        ], 422);
    }

    // 2. Purchase Invoice status update
    $purchaseInvoice->update([
        'current_status'   => $request->current_status,
        'rejection_reason' =>  in_array($request->current_status, ['REJECTED', 'RETURNED'])
                            ? $request->rejection_reason
                            : null,
        'last_action_at'   => now(),
    ]);
      DB::table('purchase_invoice_lifecycle')->insert([
                'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
                'status_tag'          => $request->current_status,
                'action_by'        => 'BUYER',
                'remarks'             => "Invoice {$request->current_status} by external buyer",
                'metadata'            => json_encode([
                    'linked_sales_invoice_id' => $purchaseInvoice->linked_sales_invoice_id,
                    'invoice_number'          => $purchaseInvoice->invoice_number,
                ]),
                'created_at'          => now(),
            ]);


    // 3. Linked Sales Invoice status update
    $salesInvoice = null;

    if ($purchaseInvoice->linked_sales_invoice_id) {
        $salesInvoice = SalesInvoice::where('invoice_id', $purchaseInvoice->linked_sales_invoice_id)->first();

        if ($salesInvoice) {
            $newSalesStatus = match($request->current_status) {
                'ACCEPTED' => 'ACCEPTED',
                'REJECTED' => 'REJECTED',
                'RETURNED' => 'RETURNED',
            };
            if ($salesInvoice->current_status === 'RETURNED') {
                $salesInvoice->update([
                    'current_status' => $newSalesStatus,
                    'invoice_locked' => false,
                ]);
            } else {
                $salesInvoice->update([
                    'current_status' => $newSalesStatus,
                    'last_action_at' => now(),
                ]);
            }
        }
    }
    $business_id = $purchaseInvoice->buyer_business_id;
      DB::table('sales_invoice_lifecycles')->insert([
            'lifecycle_id' => Str::uuid(),
            'invoice_id' => $salesInvoice->invoice_id,
            'status_tag' => $request->current_status,
            'action_by'  => 'BUYER',
            'action_by_id' => $business_id,
            'remarks'    => "Invoice {$request->current_status} by external buyer",
           'metadata'   => json_encode([
                    'channel' => 'IN_APP',
                ]),
            'created_at' => now(),
        ]);

    $notification = null;

    if ($salesInvoice) {
        $notification = Notification::where('entity_id', $salesInvoice->invoice_id)
            ->where('channel', 'IN_APP')
            ->where('is_read', false)
            ->first();

        if ($notification) {
            $notification->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
        }
    }

    $statusNotification = null;
$title = match ($request->current_status) {
    'ACCEPTED' => 'Invoice Accepted by Buyer',
    'REJECTED' => 'Invoice Rejected by Buyer',
    'RETURNED' => 'Invoice Returned by Buyer',
};
$event_type= match ($request->current_status) {
    'ACCEPTED' => 'SALES_INVOICE_ACCEPTED',
    'REJECTED' => 'SALES_INVOICE_REJECTED',
    'RETURNED' => 'SALES_INVOICE_RETURNED',
};

$description = match ($request->current_status) {
    'ACCEPTED' => "Invoice {$salesInvoice->invoice_number} has been accepted.",
    'REJECTED' => "Invoice {$salesInvoice->invoice_number} rejected. Reason: {$request->rejection_reason}",
    'RETURNED' => "Invoice {$salesInvoice->invoice_number} returned. Reason: {$request->rejection_reason}",
};
    if ($salesInvoice) {
        $statusNotification = Notification::create([
            'notification_id' => Str::uuid(),
            'business_id'     => $salesInvoice->business_id,
            'event_type'      => $event_type,
            'entity_type'     => 'SALES_INVOICE',
            'entity_id'       => $salesInvoice->invoice_id,
            'icon'            => $request->current_status === 'ACCEPTED' ? 'check-circle' : 'x-circle',
            'title'       => $title,
            'description' => $description,
            'channel'         => 'IN_APP',
            'triggered_at'    => now(),
        ]);
    }

    return response()->json([
        'status'              => true,
        'message'             => "Invoice {$request->current_status} successfully",
        'purchase_invoice'    => $purchaseInvoice,
        'sales_invoice'       => $salesInvoice,
        'notification_read'   => $notification,
        'status_notification' => $statusNotification,
    ]);
}

public function getNotifications(Request $request, string $business_id)
{
    if (!$business_id) {
        return response()->json([
            'status'  => false,
            'message' => 'Business ID is required'
        ], 400);
    }

    $notifications = Notification::where('business_id', $business_id)
        ->orderBy('triggered_at', 'desc')
        ->limit(5)->get();

    return response()->json([
        'status'        => true,
        'message'       => 'Notifications fetched successfully',
        'notifications' => $notifications->count() > 0 ? $notifications : null,
    ]);
}

}
