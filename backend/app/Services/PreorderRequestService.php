<?php

namespace App\Services;

use App\Models\InvoiceItem;
use App\Models\Program;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderLifecycle;
use App\Models\SalesInvoice;
use App\Models\SalesInvoiceLifecycle;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PreorderRequestService
{
    /*
    |--------------------------------------------------------------------------
    | PREORDER LIST FOR SELLER
    |--------------------------------------------------------------------------
    */
    public function preorderList(Request $request, string $sellerBusinessId)
    {
        try {

            /*
            |--------------------------------------------------------------------------
            | BASE QUERY
            |--------------------------------------------------------------------------
            */
            $query = PurchaseOrder::query()
                ->where('seller_business_id', $sellerBusinessId)
                ->whereIn('current_status', [
                    'SENT_TO_SELLER',
                    'ACCEPTED',
                    'REJECTED',
                    'CONVERTED_TO_INVOICE'
                ]);

            /*
            |--------------------------------------------------------------------------
            | SEARCH
            |--------------------------------------------------------------------------
            */
            $query->when($request->filled('search'), function ($q) use ($request) {

                $search = $request->search;

                $q->where(function ($sub) use ($search) {

                    $sub->where(
                        'purchase_order_number',
                        'LIKE',
                        "%{$search}%"
                    )
                        ->orWhere(
                            'current_status',
                            'LIKE',
                            "%{$search}%"
                        );
                });
            });

            /*
            |--------------------------------------------------------------------------
            | DATE FILTER
            |--------------------------------------------------------------------------
            */
            $query->when($request->filled('date_from'), function ($q) use ($request) {

                $q->whereDate(
                    'created_at',
                    '>=',
                    $request->date_from
                );
            });

            $query->when($request->filled('date_to'), function ($q) use ($request) {

                $q->whereDate(
                    'created_at',
                    '<=',
                    $request->date_to
                );
            });

            /*
            |--------------------------------------------------------------------------
            | AMOUNT FILTER
            |--------------------------------------------------------------------------
            */
            $query->when($request->filled('min_amount'), function ($q) use ($request) {

                $q->where(
                    'total_amount',
                    '>=',
                    $request->min_amount
                );
            });

            $query->when($request->filled('max_amount'), function ($q) use ($request) {

                $q->where(
                    'total_amount',
                    '<=',
                    $request->max_amount
                );
            });

            /*
            |--------------------------------------------------------------------------
            | SORTING
            |--------------------------------------------------------------------------
            */
            $sortBy = $request->input('sort_by', 'created_at');
            $sortDir = $request->input('sort_dir', 'desc');

            $allowedSorts = [
                'created_at',
                'total_amount',
                'purchase_order_number',
                'current_status'
            ];

            if (in_array($sortBy, $allowedSorts)) {

                $query->orderBy(
                    $sortBy,
                    $sortDir === 'asc' ? 'asc' : 'desc'
                );
            }

            /*
            |--------------------------------------------------------------------------
            | PAGINATION
            |--------------------------------------------------------------------------
            */
            $perPage = (int) $request->input('per_page', 10);

            $preorders = $query->paginate($perPage);

            /*
            |--------------------------------------------------------------------------
            | NO DATA FOUND
            |--------------------------------------------------------------------------
            */
            if ($preorders->isEmpty()) {

                return [
                    'success' => true,
                    'code'    => 200,
                    'message' => 'No preorder found',
                    'data'    => [],
                    'pagination' => [
                        'current_page' => 1,
                        'last_page'    => 1,
                        'per_page'     => $perPage,
                        'total'        => 0,
                    ]
                ];
            }

            /*
            |--------------------------------------------------------------------------
            | SUCCESS RESPONSE
            |--------------------------------------------------------------------------
            */
            return [
                'success' => true,
                'code'    => 200,
                'message' => 'Preorder list fetched successfully',
                'data'    => $preorders->items(),
                'pagination' => [
                    'current_page' => $preorders->currentPage(),
                    'last_page'    => $preorders->lastPage(),
                    'per_page'     => $preorders->perPage(),
                    'total'        => $preorders->total(),
                ]
            ];
        } catch (\Exception $e) {

            return [
                'success' => false,
                'code'    => 500,
                'message' => 'Something went wrong',
                'error'   => $e->getMessage(),
            ];
        }
    }

    /*
    |--------------------------------------------------------------------------
    | ACCEPT Pre ORDER
    |--------------------------------------------------------------------------
    */
    public function acceptOrder(Request $request, ?string $preOrderId)
    {
        $request->validate([
            'seller_business_id'   => 'required|exists:business_profiles,business_id',
            'fulfillment_timeline' => 'required|date',
            'fulfillment_remark'   => 'required|string',
        ]);

        $po = PurchaseOrder::where('purchase_order_id', $preOrderId)
            ->where('seller_business_id', $request->seller_business_id)
            ->first();

        if (!$po) {
            return [
                'success' => false,
                'code' => 404,
                'message' => 'Purchase order not found'
            ];
        }

        if ($po->current_status !== 'SENT_TO_SELLER') {
            return [
                'success' => false,
                'code' => 400,
                'message' => 'Invalid purchase order state'
            ];
        }

        // Update PO
        $po->update([
            'current_status'        => 'ACCEPTED',
            'po_locked'            => 1,
            'fulfillment_timeline' => $request->fulfillment_timeline,
            'fulfillment_remark'   => $request->fulfillment_remark,
        ]);

        // Meaningful lifecycle remark
        $lifecycleRemark =
            'Purchase Order accepted | Timeline: '
            . Carbon::parse($request->fulfillment_timeline)->format('d M Y h:i A')
            . ' | Remark: '
            . $request->fulfillment_remark
            . ' | Date: '
            . now()->format('Y-m-d H:i:s');

        $this->logLifecycle(
            $preOrderId,
            'ACCEPTED',
            'SELLER',
            $po->seller_business_id,
            $lifecycleRemark
        );

        return [
            'success' => true,
            'code' => 200,
            'message' => 'Purchase Order accepted successfully'
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | REJECT PRE ORDER
    |--------------------------------------------------------------------------
    */
    public function rejectOrder(Request $request, ?string $preOrderId)
    {
        $request->validate([
            'seller_business_id' => 'required|exists:business_profiles,business_id',
            'reason' => 'nullable|string'
        ]);

        $po = PurchaseOrder::where('purchase_order_id', $preOrderId)
            ->where('seller_business_id', $request->seller_business_id)
            ->first();

        if (!$po) {
            return [
                'success' => false,
                'code' => 404,
                'message' => 'Purchase order not found'
            ];
        }

        if ($po->current_status !== 'SENT_TO_SELLER') {
            return [
                'success' => false,
                'code' => 400,
                'message' => 'Invalid purchase order state'
            ];
        }

        $po->update([
            'current_status' => 'REJECTED',
            'po_locked' => 1
        ]);

        $this->logLifecycle(
            $preOrderId,
            'REJECTED',
            'SELLER',
            $po->seller_business_id,
            $request->reason
        );

        return [
            'success' => true,
            'code' => 200,
            'message' => 'Purchase Order rejected successfully'
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | CONVERT TO INVOICE
    |--------------------------------------------------------------------------
    */

    public function convertToInvoice(Request $request, ?string $preOrderId)
    {
        $request->validate([
            'seller_business_id' => 'required|exists:business_profiles,business_id',
            'reason' => 'nullable|string'
        ]);

        // Safety check
        if (!$preOrderId) {
            return [
                'success' => false,
                'code'    => 400,
                'message' => 'Purchase order ID is required'
            ];
        }

        return DB::transaction(function () use ($request, $preOrderId) {

            // 1. Clean inputs to prevent whitespace issues causing the 404
            $poId = trim($preOrderId);

            // 2. Fetch Purchase Order with CORRECT relationship names
            $po = PurchaseOrder::where('purchase_order_id', $poId)->first();

            if (!$po) {
                return [
                    'success' => false,
                    'code'    => 404,
                    'message' => 'Purchase order not found or you do not have permission to access it'
                ];
            }

            if ($po->current_status !== 'ACCEPTED') {
                return [
                    'success' => false,
                    'code'    => 400,
                    'message' => 'Only accepted purchase orders can be converted to invoices'
                ];
            }

            $defaultProgram = Program::where('is_default_marketplace', true)->first();

            if (!$defaultProgram) {
                return [
                    'success' => false,
                    'code'    => 500,
                    'message' => 'Default marketplace program not found'
                ];
            }

            // 3. Extract data properly based on your model Casts
            // Because 'buyer_info' is cast to 'array' in your model, you do NOT need json_decode()!
            $buyerCustomerInfo = $po->buyer_info;

            // Because it's a belongsTo relationship, we access it directly (no ->first() needed)
            $paymentTerm = $po->paymentTerm;

            $invoiceId = Str::uuid()->toString();

            // 4. Create the Sales Invoice
            $invoice = SalesInvoice::create([
                'invoice_id'            => $invoiceId,
                'business_id'           => $po->seller_business_id,
                'customer_id'           => $buyerCustomerInfo['address']['customer_id'] ?? Str::uuid()->toString(),
                'program_id'            => $defaultProgram->program_id,
                'invoice_number'        => 'INV-' . strtoupper(Str::random(8)),
                'invoice_type'          => 'STANDARD',
                'invoice_date'          => Carbon::now()->toDateString(),
                'due_date'              => $paymentTerm ? $paymentTerm->due_date : Carbon::now()->addDays(30)->toDateString(),
                'place_of_supply'       => $po->place_of_supply,
                'credit_period_days'    => $paymentTerm ? $paymentTerm->credit_days : 0,
                'seller_info'           => $po->seller_info, // Array cast will handle serialization
                'buyer_info'            => $po->buyer_info,  // Array cast will handle serialization
                'subtotal'              => $po->subtotal,
                'tax_amount'            => $po->tax_amount,
                'total_amount'          => $po->total_amount,
                'allow_manual_payment'  => 1,
                'allow_partial_payment' => 1,
                'current_status'        => 'DRAFT',
                'invoice_source'        => 'BIZHUBINDIA',
                'payment_route'         => 'SELLER',
                'paid_amount'           => 0.00,
                'payment_status'        => 'UNPAID',
            ]);

            // 5. Migrate Items
            foreach ($po->items as $item) {
                $discountType = $item->discount_type ? ucfirst(strtolower($item->discount_type)) : null;

                InvoiceItem::create([
                    'invoice_item_id' => Str::uuid()->toString(),
                    'invoice_id'      => $invoiceId,
                    'inventory_id'    => $item->inventory_id,
                    'quantity'        => $item->quantity,
                    'unit_price'      => $item->unit_price,
                    'igst_amount'     => $item->igst_amount,
                    'cgst_amount'     => $item->cgst_amount,
                    'sgst_amount'     => $item->sgst_amount,
                    'total_amount'    => $item->total_amount,
                    'discount_type'   => $discountType,
                    'discount_amount' => $item->discount_amount,
                    'tax_type'        => $item->tax_type,
                ]);
            }

            // 6. Create Lifecycle
            SalesInvoiceLifecycle::create([
                'lifecycle_id' => Str::uuid()->toString(),
                'invoice_id'   => $invoiceId,
                'status_tag'   => 'DRAFT',
                'action_by'    => 'SELLER',
                'remarks'      => 'Invoice drafted automatically from Purchase Order: ' . $po->purchase_order_number,
            ]);

            // 7. Update PO Status
            $po->update([
                'current_status' => 'CONVERTED_TO_INVOICE'
            ]);

            if (method_exists($this, 'logLifecycle')) {
                $this->logLifecycle(
                    $poId,
                    'CONVERTED_TO_INVOICE',
                    'SYSTEM',
                    null,
                    'Purchase Order converted to Draft Invoice'
                );
            }

            return [
                'success' => true,
                'code'    => 200,
                'message' => 'Purchase order converted to draft invoice successfully',
                'data'    => [
                    'invoice_id' => $invoiceId
                ]
            ];
        });
    }

    /*
    |--------------------------------------------------------------------------
    | LIFECYCLE LOGGER
    |--------------------------------------------------------------------------
    */
    private function logLifecycle(
        $purchaseOrderId,
        $status,
        $actionBy,
        $actionById = null,
        $remarks = null
    ) {
        PurchaseOrderLifecycle::create([
            'lifecycle_id'      => Str::uuid(),
            'purchase_order_id' => $purchaseOrderId,
            'status_tag'        => $status,
            'action_by'         => $actionBy,
            'action_by_id'      => $actionById,
            'remarks'           => $remarks,
            'created_at'        => now(),
        ]);
    }
}
