<?php

namespace App\Http\Controllers\Api\BharatConnect;

use App\Http\Controllers\Controller;
use App\Helpers\ThirdParty\EasebuzzApi;
use App\Helpers\Validation\EaseBuzz;
use App\Models\{BusinessDetailsBharatConnect, Customer, CustomerAddress, MasterState, Inventory, PurchaseInvoice, PurchaseInvoiceItem, SalesInvoice};
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use Illuminate\Support\Facades\{Cache, Log, DB};
use Carbon\Carbon;
use Exception;
use App\Http\Traits\AuthenticatesBusiness;

class BharatConnectController extends Controller
{

    use AuthenticatesBusiness;

    /**
     * Handle Bharat Connect Webhook
     */
    public function handleWebhook(Request $request)
    {
        try {
            $raw = $request->getContent();
            $data = json_decode($raw, true);

            Log::channel('bharat_connect')->info('========== WEBHOOK RECEIVED ==========');
            Log::channel('bharat_connect')->info('Event: ' . ($data['event'] ?? 'UNKNOWN'));
            Log::channel('bharat_connect')->debug('Payload: ' . $raw);

            if (!is_array($data)) {
                Log::channel('bharat_connect')->error('Invalid JSON payload');
                return response()->json(['status' => true]);
            }

            $event = $data['event'] ?? null;

            // Route to specific handler (all handlers return void)
            match ($event) {
                'SEARCH_ENTITY_RESPONSE'        => $this->searchBusinessWebhook($data),
                'NEW_INVOICE_ISSUED'            => $this->handleNewInvoiceIssued($data),
                'NEW_INVOICE_RECEIVED'          => $this->handleNewInvoiceReceived($data),
                'EDITED_INVOICE_SENT'           => $this->handleEditedInvoiceSent($data),
                'EDITED_INVOICE_RECEIVED'       => $this->handleEditedInvoiceReceived($data),
                'INVOICE_ACCEPTED_BY_BUYER'     => $this->handleInvoiceAcceptedByBuyer($data),
                'INVOICE_ACCEPTED'              => $this->handleInvoiceAccepted($data),
                'INVOICE_REJECTED_BY_BUYER'     => $this->handleInvoiceRejectedByBuyer($data),
                'INVOICE_REJECTED'              => $this->handleInvoiceRejected($data),
                'INVOICE_RETURNED_BY_BUYER'     => $this->handleInvoiceReturnedByBuyer($data),
                'INVOICE_RETURNED'              => $this->handleInvoiceReturned($data),
                'INVOICE_CLOSED_BY_SUPPLIER'    => $this->handleInvoiceClosedBySupplier($data),
                'INVOICE_CLOSED'                => $this->handleInvoiceClosed($data),
                'INVOICE_ABANDONED_BY_SUPPLIER' => $this->handleInvoiceAbandonedBySupplier($data),
                'INVOICE_ABANDONED'             => $this->handleInvoiceAbandoned($data),
                'BUSINESS_KYC_STATUS_UPDATE'    => $this->onboardResponseWebhook($data),
                default => Log::channel('bharat_connect')->warning('Unhandled event type', ['event' => $event]),
            };

            return response()->json(['status' => true]);
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('Webhook exception: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['status' => true]); // Always acknowledge
        }
    }

    // private function processNewInvoiceReceived(array $data)
    // {
    //     $easebuzzInvoiceId = trim($data['invoice_id'] ?? '');
    //     if (empty($easebuzzInvoiceId)) {
    //         Log::channel('bharat_connect')->warning('processNewInvoiceReceived: empty invoice_id');
    //         return response()->json(['status' => true]);
    //     }

    //     Log::channel('bharat_connect')->info('processNewInvoiceReceived started', [
    //         'easebuzz_invoice_id' => $easebuzzInvoiceId,
    //         'event' => $data['event'] ?? 'unknown',
    //         'status_from_webhook' => $data['status'] ?? 'not_provided',
    //     ]);

    //     try {
    //         // 1. Status mapping (webhook status -> internal status)
    //         $statusMapping = [
    //             'issued'    => 'RECEIVED',
    //             'accepted'  => 'ACCEPTED',
    //             'rejected'  => 'REJECTED',
    //             'cancelled' => 'CANCELLED',
    //             'draft'     => 'DRAFT',
    //         ];
    //         $rawStatus = strtolower(trim($data['status'] ?? 'issued'));
    //         $currentStatus = $statusMapping[$rawStatus] ?? 'RECEIVED';

    //         Log::channel('bharat_connect')->debug('Status mapping', [
    //             'raw' => $rawStatus,
    //             'mapped' => $currentStatus,
    //         ]);

    //         // 2. Payment status
    //         $paidAmount = (float) ($data['paid_amount'] ?? 0);
    //         $totalAmount = (float) ($data['invoice_amount'] ?? 0);
    //         if ($totalAmount > 0 && $paidAmount >= $totalAmount) {
    //             $paymentStatus = 'PAID';
    //         } elseif ($paidAmount > 0) {
    //             $paymentStatus = 'PARTIALLY_PAID';
    //         } else {
    //             $paymentStatus = 'UNPAID';
    //         }

    //         $sellerInfo = ($data['supplier'] ?? []);
    //         $buyerInfo  = ($data['buyer'] ?? []);

    //         // 3. Total tax from items or fallback
    //         $totalTax = 0;
    //         foreach ($data['items'] ?? [] as $item) {
    //             $totalTax += ($item['igst_amount'] ?? 0) + ($item['cgst_amount'] ?? 0) + ($item['sgst_amount'] ?? 0);
    //         }
    //         if ($totalTax == 0 && isset($data['invoice_amount'], $data['subtotal'])) {
    //             $totalTax = max(0, (float) $data['invoice_amount'] - (float) $data['subtotal']);
    //         }

    //         // 4. Credit period
    //         $creditPeriodDays = null;
    //         if (!empty($data['issue_date']) && !empty($data['due_date'])) {
    //             $invoiceDate = Carbon::parse($data['issue_date']);
    //             $dueDate = Carbon::parse($data['due_date']);
    //             $creditPeriodDays = $invoiceDate->diffInDays($dueDate);
    //         }

    //         // 5. Map buyer business ID
    //         $buyerEasebuzzId = trim($data['buyer']['business_id'] ?? '');
    //         $buyerBusinessId = null;
    //         if (!empty($buyerEasebuzzId)) {
    //             $buyerProfile = DB::table('business_profiles')
    //                 ->where('easebuuzz_id', $buyerEasebuzzId)
    //                 ->first();
    //             if ($buyerProfile) {
    //                 $buyerBusinessId = $buyerProfile->business_id;
    //             } else {
    //                 Log::channel('bharat_connect')->warning('Buyer profile not found', ['easebuzz_id' => $buyerEasebuzzId]);
    //             }
    //         }

    //         // 6. Map seller customer ID
    //         $sellerEasebuzzId = trim($data['supplier']['business_id'] ?? '');
    //         $sellerCustomerId = null;
    //         if (!empty($sellerEasebuzzId)) {
    //             $sellerProfile = DB::table('business_profiles')
    //                 ->where('easebuuzz_id', $sellerEasebuzzId)
    //                 ->first();
    //             if ($sellerProfile) {
    //                 $businessId = $sellerProfile->business_id;
    //                 $customer = Customer::where('business_id', $businessId)->first();
    //                 if ($customer) {
    //                     $sellerCustomerId = $customer->customer_id;
    //                 }
    //             } else {
    //                 Log::channel('bharat_connect')->warning('Seller profile not found', ['easebuzz_id' => $sellerEasebuzzId]);
    //             }
    //         }

    //         // 7. Link to sales invoice if exists
    //         $linkedSalesInvoiceId = null;
    //         $salesInvoice = SalesInvoice::where('easebuzz_invoice_id', $easebuzzInvoiceId)->first();
    //         if ($salesInvoice) {
    //             $linkedSalesInvoiceId = $salesInvoice->invoice_id;
    //             Log::channel('bharat_connect')->debug('Linked sales invoice', ['sales_invoice_id' => $linkedSalesInvoiceId]);
    //         }

    //         // 8. Prepare invoice data (force update of status and other fields)
    //         $invoiceData = [
    //             'easebuzz_purchaseinvoices_id' => $easebuzzInvoiceId,
    //             'purchase_invoice_number'       => trim($data['invoice_number'] ?? ''),
    //             'buyer_business_id'             => $buyerBusinessId,
    //             'seller_customer_id'            => $sellerCustomerId,
    //             'linked_sales_invoice_id'       => $linkedSalesInvoiceId,
    //             'source_platform'               => 'BHARAT_CONNECT',
    //             'invoice_date'                  => isset($data['issue_date']) ? Carbon::parse($data['issue_date'])->toDateString() : null,
    //             'due_date'                      => isset($data['due_date']) ? Carbon::parse($data['due_date'])->toDateString() : null,
    //             'credit_period_days'            => $creditPeriodDays,
    //             'seller_info'                   => $sellerInfo,
    //             'buyer_info'                    => $buyerInfo,
    //             'subtotal'                      => (float) ($data['subtotal'] ?? 0),
    //             'tax_amount'                    => $totalTax,
    //             'total_amount'                  => $totalAmount,
    //             'paid_amount'                   => $paidAmount,
    //             'payment_status'                => $paymentStatus,
    //             'current_status'                => $currentStatus,
    //             'received_at'                   => now(),
    //             'internal_note'                 => trim($data['terms_and_conditions'] ?? ''),
    //             'inventory_posted'              => false,
    //         ];

    //         // Add updated_at explicitly so we know it was refreshed
    //         $invoiceData['updated_at'] = now();

    //         // Check existence before update
    //         $existing = PurchaseInvoice::where('easebuzz_purchaseinvoices_id', $easebuzzInvoiceId)->first();
    //         if ($existing) {
    //             Log::channel('bharat_connect')->info('Updating existing purchase invoice', [
    //                 'existing_id' => $existing->purchase_invoice_id,
    //                 'old_status' => $existing->current_status,
    //                 'new_status' => $currentStatus,
    //             ]);
    //         } else {
    //             Log::channel('bharat_connect')->info('Creating new purchase invoice');
    //         }

    //         // Perform update or create
    //         $purchaseInvoice = PurchaseInvoice::updateOrCreate(
    //             ['easebuzz_purchaseinvoices_id' => $easebuzzInvoiceId],
    //             $invoiceData
    //         );

    //         // Double-check the status after update
    //         $freshInvoice = $purchaseInvoice->fresh();
    //         Log::channel('bharat_connect')->info('Purchase invoice saved', [
    //             'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
    //             'status_in_db' => $freshInvoice->current_status,
    //             'was_recently_created' => $purchaseInvoice->wasRecentlyCreated,
    //         ]);

    //         // 9. Replace items
    //         $deletedCount = PurchaseInvoiceItem::where('purchase_invoice_id', $purchaseInvoice->purchase_invoice_id)->delete();
    //         Log::channel('bharat_connect')->debug('Deleted existing items', ['count' => $deletedCount]);

    //         $itemsCreated = 0;
    //         foreach ($data['items'] ?? [] as $itemData) {
    //             $easebuzzItemId = trim($itemData['item_id'] ?? '');
    //             $inventoryId = null;
    //             if (!empty($easebuzzItemId)) {
    //                 $inventory = Inventory::where('easebuzz_item_id', $easebuzzItemId)->first();
    //                 if ($inventory) {
    //                     $inventoryId = $inventory->inventory_id;
    //                 } else {
    //                     Log::channel('bharat_connect')->warning('Inventory not found for easebuzz_item_id', ['item_id' => $easebuzzItemId]);
    //                 }
    //             }

    //             $rawDiscount = strtolower(trim($itemData['discount_type'] ?? ''));
    //             $discountType = null;
    //             if (in_array($rawDiscount, ['percent', 'percentage'])) {
    //                 $discountType = 'PERCENTAGE';
    //             } elseif ($rawDiscount === 'amount') {
    //                 $discountType = 'AMOUNT';
    //             }

    //             $rawTax = strtoupper(trim($data['gst_category'] ?? 'IGST'));
    //             $taxType = ($rawTax === 'CGST/SGST') ? 'CGST_SGST' : 'IGST';

    //             $hsnCode = trim($itemData['hsn_sac_code_value'] ?? '');
    //             if (!empty($hsnCode) && strlen($hsnCode) < 4) {
    //                 $hsnCode = str_pad($hsnCode, 4, '0', STR_PAD_LEFT);
    //             }

    //             PurchaseInvoiceItem::create([
    //                 'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
    //                 'inventory_id'        => $inventoryId,
    //                 'item_name'           => trim($itemData['item_name'] ?? ''),
    //                 'hsn_code'            => $hsnCode,
    //                 'quantity'            => (float) ($itemData['quantity'] ?? 0),
    //                 'unit_price'          => (float) ($itemData['per_unit_amount'] ?? 0),
    //                 'discount_type'       => $discountType,
    //                 'discount_amount'     => (float) ($itemData['discount_value'] ?? 0),
    //                 'tax_type'            => $taxType,
    //                 'igst_amount'         => (float) ($itemData['igst_amount'] ?? 0),
    //                 'cgst_amount'         => (float) ($itemData['cgst_amount'] ?? 0),
    //                 'sgst_amount'         => (float) ($itemData['sgst_amount'] ?? 0),
    //                 'total_amount'        => (float) ($itemData['line_total'] ?? 0),
    //                 'created_at'          => now(),
    //             ]);
    //             $itemsCreated++;
    //         }
    //         Log::channel('bharat_connect')->info('Items replaced', ['created' => $itemsCreated]);

    //         // 10. Lifecycle entry
    //         DB::table('purchase_invoice_lifecycle')->insert([
    //             'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
    //             'status_tag'          => $currentStatus,
    //             'action_by'           => 'SYSTEM',
    //             'remarks'             => 'Received via Bharat Connect webhook (' . ($data['event'] ?? 'unknown') . ')',
    //             'metadata'            => json_encode([
    //                 'event' => $data['event'] ?? null,
    //                 'hash'  => $data['hash'] ?? null,
    //             ]),
    //             'created_at'          => now(),
    //         ]);

    //         Log::channel('bharat_connect')->info('processNewInvoiceReceived completed successfully', [
    //             'easebuzz_invoice_id' => $easebuzzInvoiceId,
    //             'final_status' => $currentStatus,
    //         ]);

    //         return HttpStatus::success('Webhook processed successfully');
    //     } catch (\Throwable $e) {
    //         Log::channel('bharat_connect')->error('processNewInvoiceReceived exception', [
    //             'easebuzz_invoice_id' => $easebuzzInvoiceId,
    //             'error' => $e->getMessage(),
    //             'trace' => $e->getTraceAsString(),
    //         ]);
    //         return HttpStatus::success('Webhook acknowledged (error logged internally)');
    //     }
    // }

     // ==================================================================
    // 1. HELPER METHODS (FIXES MISSING METHOD ERRORS)
    // ==================================================================

    /**
     * Extract invoice_id from various possible payload structures.
     */
    private function extractInvoiceId(array $data)
    {
        return $data['invoice_id']
            ?? $data['data']['invoice']['invoice_id']
            ?? $data['data']['order']['invoice_id']
            ?? $data['data']['invoice_id']
            ?? null;
    }

    /**
     * Update status of either a PurchaseInvoice or SalesInvoice.
     */
    private function updateInvoiceStatus(array $data, string $newStatus, string $model = 'purchase', string $eventName = '')
    {
        $invoiceId = $this->extractInvoiceId($data);
        if (!$invoiceId) {
            Log::channel('bharat_connect')->warning('Missing invoice_id for status update', [
                'event' => $data['event'] ?? '',
                'model' => $model
            ]);
            return;
        }

        if ($model === 'purchase') {
            $invoice = PurchaseInvoice::where('easebuzz_purchaseinvoices_id', $invoiceId)->first();
            if (!$invoice && is_numeric($invoiceId)) {
                $invoice = PurchaseInvoice::find($invoiceId); // fallback by PK
            }
            $idColumn = 'purchase_invoice_id';
            $table = 'purchase_invoice_lifecycle';
        } else {
            $invoice = SalesInvoice::where('easebuzz_invoice_id', $invoiceId)->first();
            if (!$invoice && is_numeric($invoiceId)) {
                $invoice = SalesInvoice::find($invoiceId);
            }
            $idColumn = 'invoice_id';
            $table = 'sales_invoice_lifecycle';
        }

        if ($invoice) {
            $oldStatus = $invoice->current_status;
            $invoice->update(['current_status' => $newStatus]);
            Log::channel('bharat_connect')->info("Invoice status updated", [
                'model' => $model,
                'id' => $invoice->$idColumn,
                'from' => $oldStatus,
                'to' => $newStatus,
                'event' => $eventName
            ]);
            $this->logLifecycle($invoice->$idColumn, $newStatus, 'SYSTEM', "Webhook: {$eventName}", $table);
        } else {
            Log::channel('bharat_connect')->warning('Invoice not found for status update', [
                'invoice_id' => $invoiceId,
                'model' => $model,
                'event' => $eventName
            ]);
        }
    }

    /**
     * Log lifecycle entry for an invoice.
     */
    private function logLifecycle($invoiceId, string $status, string $actionBy, string $remarks, string $table)
    {
        // Safety: only allow known table names
        if (!in_array($table, ['purchase_invoice_lifecycle', 'sales_invoice_lifecycle'])) {
            Log::channel('bharat_connect')->error('Invalid lifecycle table', ['table' => $table]);
            return;
        }

        $data = [
            'status_tag' => $status,
            'action_by'  => $actionBy,
            'remarks'    => $remarks,
            'created_at' => now(),
        ];

        if ($table === 'purchase_invoice_lifecycle') {
            $data['purchase_invoice_id'] = $invoiceId;
        } else {
            $data['sales_invoice_id'] = $invoiceId;
        }

        DB::table($table)->insert($data);
    }

    /**
     * Map easebuzz business_id to local business_id.
     */
    private function getBusinessIdFromEasebuzzId(?string $easebuzzId)
    {
        if (!$easebuzzId) return null;
        return DB::table('business_profiles')->where('easebuuzz_id', $easebuzzId)->value('business_id');
    }

    // ==================================================================
    // 2. CORE SYNC METHOD FOR PURCHASE INVOICE (BUYER SIDE)
    // ==================================================================

    private function syncPurchaseInvoice(array $invoiceData, string $easebuzzInvoiceId, string $eventType)
    {
        Log::channel('bharat_connect')->info("Syncing purchase invoice", [
            'easebuzz_id' => $easebuzzInvoiceId,
            'event' => $eventType
        ]);

        $statusMap = [
            'issued'    => 'RECEIVED',
            'accepted'  => 'ACCEPTED',
            'rejected'  => 'REJECTED',
            'cancelled' => 'CANCELLED',
            'draft'     => 'DRAFT',
        ];
        $status = $statusMap[strtolower($invoiceData['status'] ?? '')] ?? 'RECEIVED';

        $paid = (float)($invoiceData['paid_amount'] ?? 0);
        $total = (float)($invoiceData['invoice_amount'] ?? 0);
        $payStatus = $paid >= $total && $total > 0 ? 'PAID' : ($paid > 0 ? 'PARTIALLY_PAID' : 'UNPAID');

        $tax = collect($invoiceData['items'] ?? [])->sum(
            fn($i) => ($i['igst_amount'] ?? 0) + ($i['cgst_amount'] ?? 0) + ($i['sgst_amount'] ?? 0)
        );

        $issue = $invoiceData['issue_date'] ?? null;
        $due   = $invoiceData['due_date'] ?? null;
        $creditDays = null;
        if ($issue && $due) {
            try {
                $creditDays = Carbon::parse($issue)->diffInDays(Carbon::parse($due));
            } catch (\Throwable $e) {
                Log::channel('bharat_connect')->warning('Invalid date format for credit days', [
                    'issue' => $issue,
                    'due' => $due
                ]);
            }
        }

        $buyerId  = $this->getBusinessIdFromEasebuzzId($invoiceData['buyer']['business_id'] ?? null);
        $sellerId = $this->getBusinessIdFromEasebuzzId($invoiceData['supplier']['business_id'] ?? null);
        $sellerCustomerId = null;
        if ($sellerId) {
            $sellerCustomerId = Customer::where('business_id', $sellerId)->value('customer_id');
            if (!$sellerCustomerId) {
                Log::channel('bharat_connect')->warning('No customer found for seller', ['seller_business_id' => $sellerId]);
            }
        }

        $linkedId = SalesInvoice::where('easebuzz_invoice_id', $easebuzzInvoiceId)->value('invoice_id');

        $invoice = PurchaseInvoice::updateOrCreate(
            ['easebuzz_purchaseinvoices_id' => $easebuzzInvoiceId],
            [
                'purchase_invoice_number'   => $invoiceData['invoice_number'] ?? '',
                'buyer_business_id'         => $buyerId,
                'seller_customer_id'        => $sellerCustomerId,
                'linked_sales_invoice_id'   => $linkedId,
                'source_platform'           => 'BHARAT_CONNECT',
                'invoice_date'              => $issue ? Carbon::parse($issue)->toDateString() : null,
                'due_date'                  => $due ? Carbon::parse($due)->toDateString() : null,
                'credit_period_days'        => $creditDays,
                'seller_info'               => $invoiceData['supplier'] ?? [],
                'buyer_info'                => $invoiceData['buyer'] ?? [],
                'subtotal'                  => $invoiceData['subtotal'] ?? 0,
                'tax_amount'                => $tax,
                'total_amount'              => $total,
                'paid_amount'               => $paid,
                'payment_status'            => $payStatus,
                'current_status'            => $status,
                'received_at'               => now(),
                'internal_note'             => $invoiceData['terms_and_conditions'] ?? '',
            ]
        );

        // Delete old items and insert new ones
        PurchaseInvoiceItem::where('purchase_invoice_id', $invoice->purchase_invoice_id)->delete();
        foreach ($invoiceData['items'] ?? [] as $item) {
            $inventoryId = null;
            if (!empty($item['item_id'])) {
                $inventoryId = Inventory::where('easebuzz_item_id', $item['item_id'])->value('inventory_id');
            }

            PurchaseInvoiceItem::create([
                'purchase_invoice_id' => $invoice->purchase_invoice_id,
                'inventory_id'        => $inventoryId,
                'item_name'           => $item['item_name'] ?? '',
                'hsn_code'            => str_pad($item['hsn_sac_code_value'] ?? '', 4, '0', STR_PAD_LEFT),
                'quantity'            => $item['quantity'] ?? 0,
                'unit_price'          => $item['per_unit_amount'] ?? 0,
                'discount_type'       => match (strtolower($item['discount_type'] ?? '')) {
                    'percent', 'percentage' => 'PERCENTAGE',
                    'amount'                => 'AMOUNT',
                    default                 => null,
                },
                'discount_amount'     => $item['discount_value'] ?? 0,
                'tax_type'            => strtoupper($invoiceData['gst_category'] ?? '') === 'CGST/SGST' ? 'CGST_SGST' : 'IGST',
                'igst_amount'         => $item['igst_amount'] ?? 0,
                'cgst_amount'         => $item['cgst_amount'] ?? 0,
                'sgst_amount'         => $item['sgst_amount'] ?? 0,
                'total_amount'        => $item['line_total'] ?? 0,
            ]);
        }

        $this->logLifecycle($invoice->purchase_invoice_id, $status, 'SYSTEM', $eventType, 'purchase_invoice_lifecycle');
        Log::channel('bharat_connect')->info("Purchase invoice synced successfully", [
            'local_id' => $invoice->purchase_invoice_id,
            'status' => $status
        ]);
    }

    // ==================================================================
    // 3. EVENT HANDLERS
    // ==================================================================

    private function handleNewInvoiceIssued(array $data)
    {
        $invoiceId = $this->extractInvoiceId($data);
        Log::channel('bharat_connect')->info('NEW_INVOICE_ISSUED (no action required)', ['id' => $invoiceId]);
    }

    private function handleNewInvoiceReceived(array $data)
    {
        $invoiceId = $this->extractInvoiceId($data);
        if (!$invoiceId) {
            Log::channel('bharat_connect')->warning('NEW_INVOICE_RECEIVED missing invoice_id');
            return;
        }
        $invoiceData = $data['data']['invoice'] ?? $data;
        $this->syncPurchaseInvoice($invoiceData, $invoiceId, 'NEW_INVOICE_RECEIVED');
    }

    private function handleEditedInvoiceSent(array $data)
    {
        $invoiceId = $this->extractInvoiceId($data);
        Log::channel('bharat_connect')->info('EDITED_INVOICE_SENT (no action required)', ['id' => $invoiceId]);
    }

    private function handleEditedInvoiceReceived(array $data)
    {
        $invoiceId = $this->extractInvoiceId($data);
        if (!$invoiceId) {
            Log::channel('bharat_connect')->warning('EDITED_INVOICE_RECEIVED missing invoice_id');
            return;
        }
        $invoiceData = $data['data']['invoice'] ?? $data;
        $this->syncPurchaseInvoice($invoiceData, $invoiceId, 'EDITED_INVOICE_RECEIVED');
    }

    private function handleInvoiceAcceptedByBuyer(array $data)
    {
        $this->updateInvoiceStatus($data, 'ACCEPTED', 'sales', 'INVOICE_ACCEPTED_BY_BUYER');
    }

    private function handleInvoiceAccepted(array $data)
    {
        $this->updateInvoiceStatus($data, 'ACCEPTED', 'purchase', 'INVOICE_ACCEPTED');
    }

    private function handleInvoiceRejectedByBuyer(array $data)
    {
        $this->updateInvoiceStatus($data, 'REJECTED', 'sales', 'INVOICE_REJECTED_BY_BUYER');
    }

    private function handleInvoiceRejected(array $data)
    {
        $this->updateInvoiceStatus($data, 'REJECTED', 'purchase', 'INVOICE_REJECTED');
    }

    private function handleInvoiceReturnedByBuyer(array $data)
    {
        $this->updateInvoiceStatus($data, 'RETURNED', 'sales', 'INVOICE_RETURNED_BY_BUYER');
    }

    private function handleInvoiceReturned(array $data)
    {
        $this->updateInvoiceStatus($data, 'RETURNED', 'purchase', 'INVOICE_RETURNED');
    }

    private function handleInvoiceClosedBySupplier(array $data)
    {
        $this->updateInvoiceStatus($data, 'CLOSED', 'sales', 'INVOICE_CLOSED_BY_SUPPLIER');
    }

    private function handleInvoiceClosed(array $data)
    {
        $this->updateInvoiceStatus($data, 'CLOSED', 'purchase', 'INVOICE_CLOSED');
    }

    private function handleInvoiceAbandonedBySupplier(array $data)
    {
        $this->updateInvoiceStatus($data, 'ABANDONED', 'sales', 'INVOICE_ABANDONED_BY_SUPPLIER');
    }

    private function handleInvoiceAbandoned(array $data)
    {
        $this->updateInvoiceStatus($data, 'ABANDONED', 'purchase', 'INVOICE_ABANDONED');
    }

    /**
     * Handle OnBoard Response Webhook (KYC status update)
     */
    private function onboardResponseWebhook(array $data)
    {
        try {
            Log::channel('bharat_connect')->info('Processing KYC update webhook', [
                'event' => $data['event'] ?? 'unknown',
            ]);

            $innerData = $data['payload']['data'] ?? $data['data'] ?? [];
            $easebuzzUserId = $innerData['id'] ?? null;

            if (!$easebuzzUserId) {
                Log::channel('bharat_connect')->warning('KYC webhook missing user id');
                return;
            }

            $bharatRow = BusinessDetailsBharatConnect::where('easebuzz_user_id', $easebuzzUserId)
                ->orderByDesc('id')
                ->first();

            if (!$bharatRow) {
                Log::channel('bharat_connect')->warning('No matching BusinessDetailsBharatConnect record', [
                    'easebuzz_user_id' => $easebuzzUserId
                ]);
                return;
            }

            // Extract nested data
            $bc = $innerData['bharat_connect_details'] ?? [];
            $master = $innerData['master_parent_details'] ?? [];
            $immediate = $innerData['immediate_parent_details'] ?? [];
            $kyc = $innerData['kyc_details'] ?? [];
            $businessKyc = $kyc['kyc_business_details'] ?? [];
            $consent = $innerData['consent_details'][0] ?? [];

            // Parse consent timestamp safely
            $consentTimestamp = null;
            if (!empty($consent['consent_timestamp'])) {
                try {
                    $consentTimestamp = Carbon::createFromFormat('d-m-Y H:i:s', $consent['consent_timestamp'])
                        ->format('Y-m-d H:i:s');
                } catch (\Throwable $e) {
                    Log::channel('bharat_connect')->warning('Failed to parse consent timestamp', [
                        'raw' => $consent['consent_timestamp']
                    ]);
                }
            }

            $updates = [
                'event' => $data['event'] ?? $bharatRow->event,
                'b2b_id' => $bc['b2b_id'] ?? $bharatRow->b2b_id,
                'sub_business_b2b_id_description' => $bc['sub_business_b2b_id_description'] ?? $bharatRow->sub_business_b2b_id_description,
                'sub_business_privacy_type' => $bc['sub_business_privacy_type'] ?? $bharatRow->sub_business_privacy_type,
                'sub_business_unit_type' => $bc['sub_business_unit_type'] ?? $bharatRow->sub_business_unit_type,
                'bharat_connect_status' => $bc['bharat_connect_status'] ?? $bharatRow->bharat_connect_status,
                'transaction_id' => $bc['transaction_id'] ?? $bharatRow->transaction_id,
                'result' => $bc['result'] ?? $bharatRow->result,
                'error_code' => $bc['errorCd'] ?? $bharatRow->error_code,
                'error_detail' => $bc['errorDtl'] ?? $bharatRow->error_detail,
                'error_field' => $bc['errorField'] ?? $bharatRow->error_field,
                'master_parent_id' => $master['master_parent_id'] ?? $bharatRow->master_parent_id,
                'master_parent_b2b_id' => $master['master_parent_b2b_id'] ?? $bharatRow->master_parent_b2b_id,
                'immediate_parent_id' => $immediate['immediate_parent_id'] ?? $bharatRow->immediate_parent_id,
                'immediate_parent_b2b_id' => $immediate['immediate_parent_b2b_id'] ?? $bharatRow->immediate_parent_b2b_id,
                'kyc_token' => $kyc['kyc_token'] ?? $bharatRow->kyc_token,
                'kyc_status' => $kyc['kyc_status'] ?? $bharatRow->kyc_status,
                'verification_level' => $kyc['verification_level'] ?? $bharatRow->verification_level,
                'verification_level_kyc_status' => $kyc['verification_level_kyc_status'] ?? $bharatRow->verification_level_kyc_status,
                'entity_type' => $kyc['entity_type'] ?? $bharatRow->entity_type,
                'mcc_code' => $kyc['mcc_code'] ?? $bharatRow->mcc_code,
                'cin' => $kyc['cin'] ?? $bharatRow->cin,
                'din' => $kyc['din'] ?? $bharatRow->din,
                'kyc_basic_details' => $kyc['kyc_basic_details'] ?? $bharatRow->kyc_basic_details,
                'kyc_bank_details' => $kyc['kyc_bank_details'] ?? $bharatRow->kyc_bank_details,
                'primary_business_identifier' => $businessKyc['primary_business_identifier'] ?? $bharatRow->primary_business_identifier,
                'other_business_identifiers' => $businessKyc['other_business_identifiers'] ?? $bharatRow->other_business_identifiers,
                'consent_event_description' => $consent['consent_event_description'] ?? $bharatRow->consent_event_description,
                'consent_url' => $consent['consent_url'] ?? $bharatRow->consent_url,
                'consent_parameter' => $consent['consent_parameter'] ?? $bharatRow->consent_parameter,
                'consent_status' => $consent['consent_status'] ?? $bharatRow->consent_status,
                'consent_timestamp' => $consentTimestamp ?? $bharatRow->consent_timestamp,
            ];

            // Remove null values to avoid overwriting with null (preserve existing data)
            $updates = array_filter($updates, fn($value) => !is_null($value));

            $bharatRow->update($updates);

            Log::channel('bharat_connect')->info('KYC status updated successfully', [
                'record_id' => $bharatRow->id,
                'kyc_status' => $updates['kyc_status'] ?? $bharatRow->kyc_status,
            ]);
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('KYC webhook processing error', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            // Do not rethrow – webhook must always return 200
        }
    }

    /**
     * Handle Search Business Webhook Response
     */
    private function searchBusinessWebhook(array $data)
    {
        $businesses = $data['data']['data'] ?? $data['data'] ?? [];

        if (!is_array($businesses)) {
            Log::channel('bharat_connect')->warning('Search business webhook: invalid business data format');
            return;
        }

        $count = 0;
        foreach ($businesses as $business) {
            $b2bId = $business['b2b_id'] ?? null;
            $gstin = $business['gstin'] ?? null;

            if ($b2bId) {
                Cache::forever('bharat_connect_search_' . $b2bId, $business);
                $count++;
            }

            if ($gstin && $gstin !== $b2bId) {
                Cache::forever('bharat_connect_search_' . $gstin, $business);
                $count++;
            }
        }

        Log::channel('bharat_connect')->info('Search business webhook processed', [
            'businesses_received' => count($businesses),
            'cache_entries_created' => $count
        ]);
    }

    // /**
    //  * Generate alphanumeric B2B ID
    //  */
    // private function generateAlphaNumericB2BId($length = 6)
    // {
    //     $characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    //     $result = '';

    //     for ($i = 0; $i < $length; $i++) {
    //         $result .= $characters[random_int(0, strlen($characters) - 1)];
    //     }
    //     return $result;
    // }

    // /**
    //  * Remove special characters from string
    //  */
    // private function removeSpecialChars($string)
    // {
    //     $cleaned = preg_replace('/[^A-Za-z0-9\s]/', '', $string);
    //     return $cleaned;
    // }

    // /**
    //  * Onboard business to Bharat Connect
    //  */
    // public function businessOnBoard(Request $request)
    // {
    //     try {
    //         $business = $this->AuthenticatedBusinessdata($request);
    //         if ($business instanceof \Illuminate\Http\JsonResponse) {
    //             return $business;
    //         }

    //         // Validate request
    //         if (($validation = EaseBuzz::validateOnBoard($request)) !== true) {
    //             return HttpStatus::badRequest($validation);
    //         }

    //         if (!$business) {
    //             return HttpStatus::notFound('Business Profile not found');
    //         }

    //         if (!$business->verified) {
    //             return HttpStatus::badRequest('Verify your Business Profile first');
    //         }

    //         $gstin = trim($business->gstin ?? '');
    //         $pan = '';

    //         if (!empty($gstin) && strlen($gstin) === 15) {
    //             $pan = substr($gstin, 2, 10);
    //         }

    //         $randomB2BId = $this->generateAlphaNumericB2BId(6);

    //         // Create or update Bharat Connect record
    //         $bharatConnect = BusinessDetailsBharatConnect::updateOrCreate(
    //             ['business_id' => $business->business_id],
    //             [
    //                 'event' => 'ONBOARD_INITIATED',
    //                 'bharat_connect_status' => 'PENDING',
    //                 'kyc_status' => 'PENDING',
    //                 'verification_level' => 3,
    //                 'entity_type' => 'COMPANY',
    //             ]
    //         );

    //         // Check if already onboarded (prevent duplicate)
    //         if (!empty($bharatConnect->easebuzz_user_id)) {
    //             return HttpStatus::success('Business already onboarded', [
    //                 'easebuzz_id' => $bharatConnect->easebuzz_user_id
    //             ]);
    //         }

    //         $businessAddressRaw = $business->primary_address;
    //         $businessAddress = [];

    //         if (is_string($businessAddressRaw)) {
    //             $businessAddress = json_decode($businessAddressRaw, true) ?: [];
    //         } elseif (is_array($businessAddressRaw)) {
    //             $businessAddress = $businessAddressRaw;
    //         }

    //         if (isset($businessAddress[0]) && is_array($businessAddress[0])) {
    //             $businessAddress = $businessAddress[0];
    //         }

    //         $address_line_1 = $businessAddress['address_line_1'] ?? '';
    //         $address_line_2 = $businessAddress['address_line_2'] ?? '';
    //         $address_line_3 = $businessAddress['address_line_3'] ?? '';
    //         $state          = $businessAddress['state'] ?? '';
    //         $city           = $businessAddress['city'] ?? '';
    //         $pincode        = $businessAddress['pin_code'] ?? $businessAddress['pincode'] ?? '';

    //         $business_name_cleaned = $this->removeSpecialChars(trim($business->business_name));

    //         $payload = [
    //             "email" => trim($business->primary_email),
    //             "phone" => trim($business->bank_linked_mobile),
    //             "business_name" => $business_name_cleaned,
    //             "legal_name" => $business_name_cleaned,
    //             "gstin" => $gstin,
    //             "pan" => $pan,
    //             "address" => [
    //                 "type" => "BRANCH OFFICE",
    //                 "address_line_1" => trim($address_line_1),
    //                 "address_line_2" => trim($address_line_2),
    //                 "address_line_3" => trim($address_line_3),
    //                 "state" => trim($state),
    //                 "city" => trim($city),
    //                 "pincode" => trim($pincode)
    //             ],
    //             "allow_login_access" => true,
    //             "is_sub_business" => false,
    //             "entity_type" => "COMPANY",
    //             "push_to_nbbl" => true,
    //             "default_b2b_id" => (string)$randomB2BId,
    //             "verification_level" => 3,
    //         ];

    //         if ($request->has('parent_business_id') && !empty($request->parent_business_id)) {
    //             $payload['parent_business_id'] = $request->parent_business_id;
    //         }

    //         /** @var \Illuminate\Http\JsonResponse $response */
    //         $response = EasebuzzApi::OnBoarding($payload);

    //         // Extract data from JsonResponse
    //         $responseData = $response->getData(true); // associative array

    //         // OnBoarding returns a 201 Created on success, which has status true
    //         if (!$responseData['status']) {
    //             $errorMsg = $responseData['message'] ?? 'Easebuzz Onboarding Failed';

    //             // Log the full failure response for debugging
    //             Log::channel('bharat_connect')->error('Easebuzz onboarding failed', [
    //                 'error_message' => $errorMsg,
    //                 'response_data' => $responseData,
    //             ]);

    //             // Check for email exists error
    //             $emailErrorInData = isset($responseData['data']['message']) && str_contains(strtolower($responseData['data']['message']), 'email');
    //             if ($emailErrorInData || str_contains(strtolower($errorMsg), 'email')) {
    //                 // Log specific email conflict
    //                 Log::channel('bharat_connect')->warning('Email already in use during onboarding', [
    //                     'error' => $errorMsg,
    //                     'data' => $responseData['data'] ?? [],
    //                 ]);
    //                 return HttpStatus::badRequest('This email is already in use');
    //             }

    //             return HttpStatus::badRequest($errorMsg, $responseData['data'] ?? []);
    //         }

    //         // Success: extract the actual Easebuzz response data
    //         $easebuzzResponseData = $responseData['data'] ?? [];
    //         // Some endpoints wrap data inside another 'data' key
    //         $userData = $easebuzzResponseData['data']['user'] ?? $easebuzzResponseData['user'] ?? $easebuzzResponseData;
    //         $consentDetails = $userData['consent_details'][0] ?? [];

    //         // Update Bharat Connect record
    //         $bharatConnect->update([
    //             'easebuzz_user_id' => $userData['id'] ?? null,
    //             'event' => 'ONBOARD_REQUEST_SENT',
    //             'bharat_connect_status' => $userData['bharat_connect_details']['bharat_connect_status'] ?? 'PENDING',
    //             'consent_url' => $consentDetails['consent_url'] ?? null,
    //             'consent_parameter' => $consentDetails['consent_parameter'] ?? null,
    //             'consent_status' => $consentDetails['consent_status'] ?? 'PENDING',
    //         ]);


    //         $business->update([
    //             'easebuuzz_id' => $userData['id'] ?? null,
    //         ]);

    //         return HttpStatus::success('Business onboarded successfully', [
    //             'easebuzz_id' => $userData['id'] ?? null,
    //         ]);
    //     } catch (Exception $e) {
    //         // Log full exception for debugging
    //         Log::error('Business OnBoard Exception: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
    //         return HttpStatus::serverError($e->getMessage());
    //     }
    // }

    private function generateAlphaNumericB2BId($length = 6)
    {
        return substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, $length);
    }

    private function removeSpecialChars($string)
    {
        return preg_replace('/[^A-Za-z0-9\s]/', '', $string);
    }

    private function extractAddress($addressRaw)
    {
        $addr = is_string($addressRaw) ? json_decode($addressRaw, true) : $addressRaw;
        return $addr[0] ?? $addr ?? [];
    }

    private function resolveEvent(array $user, array $response): string
    {
        // Priority: API event → derive from status → fallback
        if (!empty($user['event'])) return $user['event'];
        if (!empty($response['data']['event'])) return $response['data']['event'];

        $status = $user['bharat_connect_details']['bharat_connect_status'] ?? '';

        return match ($status) {
            'APPROVED' => 'ONBOARD_SUCCESS',
            'REJECTED' => 'ONBOARD_FAILED',
            default    => 'ONBOARD_REQUEST_SENT',
        };
    }

    public function businessOnBoard(Request $request)
    {
        try {
            // Auth business
            $business = $this->AuthenticatedBusinessdata($request);
            if ($business instanceof \Illuminate\Http\JsonResponse) return $business;

            // Validation
            if (($validation = EaseBuzz::validateOnBoard($request)) !== true) {
                return HttpStatus::badRequest($validation);
            }

            if (!$business || !$business->verified) {
                return HttpStatus::badRequest('Business not found or not verified');
            }

            // GST & PAN
            $gstin = trim($business->gstin ?? '');
            $pan   = (strlen($gstin) === 15) ? substr($gstin, 2, 10) : '';

            // Create or fetch BharatConnect record
            $bharatConnect = BusinessDetailsBharatConnect::firstOrCreate(
                ['business_id' => $business->business_id],
                [
                    'event' => 'ONBOARD_INITIATED',
                    'bharat_connect_status' => 'PENDING',
                    'kyc_status' => 'PENDING',
                    'verification_level' => 3,
                    'entity_type' => 'COMPANY',
                ]
            );

            // Prevent duplicate onboarding
            if ($bharatConnect->easebuzz_user_id) {
                return HttpStatus::success('Already onboarded', [
                    'easebuzz_id' => $bharatConnect->easebuzz_user_id
                ]);
            }

            // Address
            $addr = $this->extractAddress($business->primary_address);

            // Clean name
            $cleanName = $this->removeSpecialChars(trim($business->business_name));

            // Payload
            $payload = [
                "email" => trim($business->primary_email),
                "phone" => trim($business->bank_linked_mobile),
                "business_name" => $cleanName,
                "legal_name" => $cleanName,
                "gstin" => $gstin,
                "pan" => $pan,
                "address" => [
                    "type" => "BRANCH OFFICE",
                    "address_line_1" => $addr['address_line_1'] ?? '',
                    "address_line_2" => $addr['address_line_2'] ?? '',
                    "address_line_3" => $addr['address_line_3'] ?? '',
                    "state" => $addr['state'] ?? '',
                    "city" => $addr['city'] ?? '',
                    "pincode" => $addr['pin_code'] ?? $addr['pincode'] ?? '',
                ],
                "allow_login_access" => true,
                "entity_type" => "COMPANY",
                "push_to_nbbl" => true,
                "default_b2b_id" => $this->generateAlphaNumericB2BId(),
                "verification_level" => 3,
            ];

            if ($request->filled('parent_business_id')) {
                $payload['parent_business_id'] = $request->parent_business_id;
            }

            // API Call
            $apiResponse = EasebuzzApi::OnBoarding($payload)->getData(true);

            // Handle failure
            if (!$apiResponse['status']) {
                $msg = $apiResponse['message'] ?? 'Onboarding failed';

                Log::channel('bharat_connect')->error('Onboarding failed', [
                    'response' => $apiResponse
                ]);

                if (str_contains(strtolower($msg), 'email')) {
                    return HttpStatus::badRequest('Email already in use');
                }

                return HttpStatus::badRequest($msg, $apiResponse['data'] ?? []);
            }

            // Extract user safely
            $data = $apiResponse['data'] ?? [];
            $user = $data['data']['user'] ?? $data['user'] ?? $data;
            $consent = $user['consent_details'][0] ?? [];

            // Dynamic event
            $event = $this->resolveEvent($user, $apiResponse);

            // Update DB
            $bharatConnect->update([
                'easebuzz_user_id' => $user['id'] ?? null,
                'event' => $event,
                'bharat_connect_status' => $user['bharat_connect_details']['bharat_connect_status'] ?? 'PENDING',
                'consent_url' => $consent['consent_url'] ?? null,
                'consent_parameter' => $consent['consent_parameter'] ?? null,
                'consent_status' => $consent['consent_status'] ?? 'PENDING',
            ]);

            $business->update([
                'easebuuzz_id' => $user['id'] ?? null,
            ]);

            return HttpStatus::success('Onboarded successfully', [
                'easebuzz_id' => $user['id'] ?? null,
            ]);
        } catch (Exception $e) {
            Log::error('Onboarding Exception', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return HttpStatus::serverError('Something went wrong');
        }
    }

    public function bharatOnboardUrl(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $bharat = BusinessDetailsBharatConnect::where('business_id', $business->business_id)
                ->latest('id')
                ->first();

            if (!$bharat) {
                return HttpStatus::notFound("Bharat Connect details not found.");
            }

            // Decode JSON safely
            $primary = is_string($bharat->primary_business_identifier)
                ? json_decode($bharat->primary_business_identifier, true)
                : $bharat->primary_business_identifier;

            $others = is_string($bharat->other_business_identifiers)
                ? json_decode($bharat->other_business_identifiers, true)
                : $bharat->other_business_identifiers;

            $primary = is_array($primary) ? $primary : [];
            $others  = is_array($others) ? $others : [];

            // Always build matching_percent with safe defaults
            $match = [
                'primary_business_identifier' => [
                    'document_name'    => $primary['document_name'] ?? '',
                    'match_percentage' => (int) ($primary['match_percentage'] ?? 0),
                ],
                'other_business_identifiers' => [],
            ];

            if (!empty($others)) {
                foreach ($others as $doc) {
                    $match['other_business_identifiers'][] = [
                        'document_name'    => $doc['document_name'] ?? '',
                        'match_percentage' => (int) ($doc['match_percentage'] ?? 0),
                    ];
                }
            }

            return HttpStatus::success("Bharat Connect details fetched successfully.", [
                'event'            => $bharat->event ?? '',
                'easebuzz_id'      => $bharat->easebuzz_user_id ?? '',
                'consent_url'      => $bharat->consent_url ?? '',
                'matching_percent' => $match
            ]);
        } catch (\Throwable $e) {
            Log::error('Bharat Connect URL Error', ['error' => $e->getMessage()]);
            return HttpStatus::serverError(
                config('app.debug') ? $e->getMessage() : "Something went wrong."
            );
        }
    }

    /**
     * Sync Bharat Connect data to Business Profile
     */
    public function syncBharatConnectToBusiness(Request $request, $businessId)
    {
        try {

            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Fetch latest Bharat Connect details
            $bharat = BusinessDetailsBharatConnect::where('business_id', $business->business_id)
                ->latest('id')
                ->first();

            if (!$bharat) {
                return HttpStatus::notFound("Bharat Connect details not found.");
            }

            $business->update([
                'b2b_id' => $bharat->b2b_id ?? null,
                'easebuuzz_id' => $bharat->easebuzz_user_id ?? null,
            ]);

            return HttpStatus::success("Business profile updated with Bharat Connect IDs", [
                'business_id' => $business->business_id,
                'b2b_id' => $business->b2b_id,
                'easebuuzz_id' => $business->easebuuzz_id,
            ]);
        } catch (\Throwable $e) {
            return HttpStatus::serverError(
                config('app.debug') ? $e->getMessage() : "Something went wrong."
            );
        }
    }

    /**
     * Map businesses on Bharat Connect
     */
    public function BusinessMapCustomer(Request $request, $businessId)
    {
        try {

            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $customer = Customer::find($request->customer_id);
            if (!$customer) {
                return HttpStatus::notFound('Customer not found.');
            }

            // Prepare payload for Easebuzz MapBusiness
            $payload = [
                'requestor_business_id'    => $business->easebuuzz_id,
                'requestor_b2b_id'         => $business->b2b_id,
                'counterparty_business_id' => $customer->easebuuzz_id,
                'counterparty_b2b_id'      => $customer->bharat_connect_b2b_id,
            ];

            /** @var \Illuminate\Http\Client\Response $response */
            $response = EasebuzzApi::MapBusiness($payload);

            if (
                $response['success'] ||
                (isset($response['message']) && str_contains(strtolower($response['message']), 'already mapped'))
            ) {

                if (!$customer->counterparty_flag) {
                    $customer->update([
                        'counterparty_flag' => true
                    ]);
                }

                return HttpStatus::success(
                    'Customer mapped successfully',
                    [
                        'customer' => $customer->fresh(),
                    ]
                );
            }

            // Mapping failed
            return HttpStatus::badGateway($response['message'] ?? 'Easebuzz mapping failed');
        } catch (\Throwable $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
    /**
     * Add address for mapped businesses
     */
    public function CustomerAddAddress(Request $request, $businessId)
    {
        try {

            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $customer = Customer::find($request->customer_id);
            if (!$customer) {
                return HttpStatus::notFound('Customer not found.');
            }

            if (!$customer->counterparty_flag) {
                return HttpStatus::badRequest('Customer is not mapped with requestor business.');
            }

            // Validate request
            $validation = EaseBuzz::validateCustomerAddress($request->all());
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            $state = MasterState::where('state_name', $request->state)
                ->where('is_active', true)
                ->first();

            if (!$state) {
                return HttpStatus::badRequest('Invalid state provided.');
            }

            $StateCode = $state->state_code;
            $stateName = $state->state_name;

            // Get address types for different purposes
            $apiAddressType = EaseBuzz::normalizeAddressType($request->address_type, 'api');
            $localAddressType = EaseBuzz::normalizeAddressType($request->address_type, 'db');

            $payload = [
                "requestor_business" => [
                    "requestor_business_id" => $business->easebuuzz_id,
                    "requestor_b2b_id" => $business->b2b_id,
                    "requestor_gstin" => $business->gstin
                ],
                "counterparty_business" => [
                    "counterparty_business_id" => $customer->easebuuzz_id,
                    "counterparty_b2b_id" => $customer->bharat_connect_b2b_id,
                    "counterparty_gstin" => $customer->gstin
                ],
                "address" => [
                    "type" => $apiAddressType,
                    "address_line_1" => $request->address_line_1,
                    "address_line_2" => $request->address_line_2,
                    "address_line_3" => $request->address_line_3,
                    "city" => $request->city,
                    "state" => $StateCode,
                    "pincode" => $request->pincode
                ]
            ];

            /** @var \Illuminate\Http\Client\Response $response */
            $response = EasebuzzApi::AddAddress($payload);

            if (!$response['status']) {
                return HttpStatus::badGateway($response['message'] ?? 'Easebuzz address creation failed.');
            }

            $easebuzzData = $response['data'] ?? [];
            $easebuzzAddressId = $easebuzzData['data']['address']['id'] ?? null;

            if (!$easebuzzAddressId) {
                return HttpStatus::badGateway('Failed to get address ID from Easebuzz response.');
            }

            $address = CustomerAddress::create([
                'customer_id' => $customer->customer_id,
                'easebuzz_id' => $easebuzzAddressId,
                'address_line_1' => $request->address_line_1,
                'address_line_2' => $request->address_line_2,
                'address_line_3' => $request->address_line_3,
                'city' => $request->city,
                'state' => $stateName,
                'pincode' => $request->pincode,
                'country' => 'India',
                'address_type' => $localAddressType
            ]);

            // Return only the address without easebuzz_response
            return HttpStatus::success('Address added successfully', [
                'address' => $address
            ]);
        } catch (\Throwable $e) {
            return HttpStatus::serverError($e);
        }
    }

    /**
     * Retrieve addresses for mapped businesses
     */

    public function retrieveCustomerAddresses(Request $request, $businessId)
    {
        try {

            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $customer = Customer::where('business_id', $business->business_id)
                ->where(function ($q) use ($request) {

                    if (!empty($request->counterparty_business_id)) {
                        $q->where('easebuuzz_id', $request->counterparty_business_id);
                    }

                    if (!empty($request->counterparty_b2b_id)) {
                        $q->orWhere('bharat_connect_b2b_id', $request->counterparty_b2b_id);
                    }

                    if (!empty($request->counterparty_gstin)) {
                        $q->orWhere('gstin', $request->counterparty_gstin);
                    }
                })
                ->first();

            if (!$customer) {
                return HttpStatus::notFound('Customer not found.');
            }

            $payload = [
                'requestor_business_id' => $business->easebuuzz_id,
                'requestor_b2b_id' => $business->b2b_id,
                'requestor_gstin' => $business->gstin,
                'counterparty_business_id' => $customer->easebuuzz_id,
                'counterparty_b2b_id' => $customer->bharat_connect_b2b_id,
                'counterparty_gstin' => $customer->gstin,
            ];

            $response = EasebuzzApi::RetrieveAddress($payload)->getData(true);

            if (!$response['status']) {
                return HttpStatus::badGateway($response['message'] ?? 'Easebuzz API failed');
            }

            $addresses = $response['data']['data']['results'] ?? [];

            $typeMap = [
                'billing' => 'BILLING',
                'shipping' => 'SHIPPING',
                'both' => 'BOTH'
            ];

            foreach ($addresses as $addr) {

                $addressType = $typeMap[strtolower($addr['address_type'] ?? '')] ?? 'BOTH';

                CustomerAddress::updateOrCreate(
                    [
                        'customer_id' => $customer->customer_id,
                        'address_line_1' => $addr['address_line_1']
                    ],
                    [
                        'address_line_2' => $addr['address_line_2'] ?? null,
                        'address_line_3' => $addr['address_line_3'] ?? null,
                        'city' => $addr['city'] ?? null,
                        'state' => $addr['state'] ?? null,
                        'pincode' => $addr['pincode'] ?? null,
                        'country' => 'India',
                        'address_type' => $addressType
                    ]
                );
            }

            return HttpStatus::success(
                'Addresses synced successfully',
                [
                    'customer' => $customer->load('addresses')
                ]
            );
        } catch (\Throwable $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}
