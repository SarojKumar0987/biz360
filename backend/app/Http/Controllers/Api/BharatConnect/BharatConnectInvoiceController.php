<?php

namespace App\Http\Controllers\Api\BharatConnect;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Models\{UqcsMaster, Inventory, SalesInvoice, MasterState, InvoiceItem, PurchaseInvoice};
use App\Helpers\ThirdParty\EasebuzzApi;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;
use App\Http\Traits\AuthenticatesBusiness;

class BharatConnectInvoiceController extends Controller
{
    use AuthenticatesBusiness;
    public function getUqcsMaster(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $uqcs = UqcsMaster::all();

            return HttpStatus::success(
                "UQCS Master data fetched successfully",
                $uqcs->toArray()
            );
        } catch (\Throwable $e) {
            return HttpStatus::serverError($e);
        }
    }

    public function createInventory(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Validate
            try {
                $request->validate([
                    'inventory_id' => 'required|uuid|exists:inventories,inventory_id',
                ], [
                    'inventory_id.required' => 'Inventory ID is required.',
                    'inventory_id.uuid'     => 'Inventory ID must be a valid UUID.',
                    'inventory_id.exists'   => 'Inventory not found.',
                ]);
            } catch (ValidationException $e) {
                return HttpStatus::unprocessableEntity(
                    $e->errors()['inventory_id'][0] ?? 'Validation error',
                    $e->errors()
                );
            }

            $inventory = Inventory::where('inventory_id', $request->inventory_id)
                ->where('business_id', $businessId)
                ->first();

            if (!$inventory) {
                return HttpStatus::notFound('Inventory not found or not authorized.');
            }

            if (empty($business->easebuuzz_id)) {
                return HttpStatus::success(
                    'Inventory found, but Easebuzz is not linked to this business.',
                    $inventory->toArray()
                );
            }

            if (!empty($inventory->easebuzz_item_id)) {
                return HttpStatus::success(
                    'Inventory already synced with Easebuzz.',
                    ['inventory' => $inventory]
                );
            }

            $unitOfMeasure = strtolower(trim($inventory->unit_of_measure ?? ''));

            $uqc = UqcsMaster::whereRaw('LOWER(quantity_description) = ?', [$unitOfMeasure])
                ->orWhereRaw('LOWER(uqc_code) = ?', [$unitOfMeasure])
                ->first();

            if (!$uqc) {
                $uqc = UqcsMaster::where('uqc_code', 'OTH')->first();
            }

            if (!$uqc) {
                return HttpStatus::serverError('UQC configuration missing');
            }

            // Call Easebuzz API
            $easebuzzResponse = EasebuzzApi::createItem([
                'business_id'          => $business->easebuuzz_id,
                'business_b2b_id'      => $business->b2b_id,
                'item_name'            => $inventory->item_name,
                'unit_name'            => $uqc->quantity_description,
                'unique_quantity_code' => $uqc->uqc_code,
                'amount_per_unit'      => (string) $inventory->unit_price,
                'tax_percentage'       => (string) ($inventory->igst_rate ?? 0),
                'hsn_code'             => $inventory->hsn_code ?? '',
                'custom_fields'        => ['custom_field_1' => 'N/A'],
            ]);

            // Save Easebuzz Item ID if successful
            if ($easebuzzResponse['status'] ?? false) {
                $itemId = $easebuzzResponse['data']['data']['item']['id']
                    ?? $easebuzzResponse['data']['item']['id']
                    ?? $easebuzzResponse['data']['id']
                    ?? null;

                if ($itemId) {
                    $inventory->update(['easebuzz_item_id' => $itemId]);
                    $inventory->refresh();

                    return HttpStatus::success(
                        'Inventory synced with Easebuzz successfully.',
                        ['inventory' => $inventory]
                    );
                }
            }

            return HttpStatus::success(
                'Inventory sync completed.',
                [
                    'inventory' => $inventory,
                ]
            );
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('createInventory Exception', [
                'error' => $e->getMessage(),
                'line'  => $e->getLine(),
                'file'  => $e->getFile(),
            ]);

            return HttpStatus::serverError($e);
        }
    }

    public function createEasebuzzInvoice(Request $request, string $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // 1. Validate request
            try {
                $request->validate([
                    'invoice_id' => 'required|uuid|exists:sales_invoices,invoice_id',
                    'items' => 'required|array|min:1',
                    'items.*.invoice_item_id' => 'required|uuid|exists:invoice_items,invoice_item_id',
                    'items.*.inventory_id' => 'required|uuid|exists:inventories,inventory_id',
                    'items.*.quantity' => 'required|numeric|min:0.01',
                    'items.*.unit_price' => 'required|numeric|min:0',
                    'items.*.discount_type' => 'nullable|string|in:Percentage,Amount,percentage,amount',
                    'items.*.discount_amount' => 'nullable|numeric|min:0',
                    'items.*.tax_type' => 'nullable|string|in:IGST,CGST,SGST,UTGST,NO TAX',
                    'items.*.igst_amount' => 'nullable|numeric|min:0',
                    'items.*.cgst_amount' => 'nullable|numeric|min:0',
                    'items.*.sgst_amount' => 'nullable|numeric|min:0',
                    'items.*.total_amount' => 'nullable|numeric|min:0',
                ]);
            } catch (ValidationException $e) {
                return HttpStatus::unprocessableEntity('Validation error', $e->errors());
            }

            // 2. Fetch invoice and verify permissions
            $invoice = SalesInvoice::with(['customer.addresses'])
                ->where('invoice_id', $request->invoice_id)
                ->where('business_id', $business->business_id)
                ->first();

            if (!$invoice) {
                return HttpStatus::notFound('Invoice not found.');
            }

            if ($invoice->current_status !== 'PUBLISHED') {
                return HttpStatus::badRequest('Only PUBLISHED invoices can be synced to Easebuzz.');
            }

            $customer = $invoice->customer;
            if (!$customer) {
                return HttpStatus::notFound('Customer not found for this invoice.');
            }
            if (!$customer->counterparty_flag) {
                return HttpStatus::unprocessableEntity('Customer counterparty flag is not enabled.');
            }

            // 3. Update invoice items with frontend values (no recalculation)
            foreach ($request->items as $itemData) {
                $invoiceItem = InvoiceItem::where('invoice_item_id', $itemData['invoice_item_id'])
                    ->where('invoice_id', $invoice->invoice_id)
                    ->first();

                if (!$invoiceItem) {
                    return HttpStatus::unprocessableEntity("Item {$itemData['invoice_item_id']} does not belong to this invoice.");
                }

                $invoiceItem->update([
                    'quantity' => $itemData['quantity'],
                    'unit_price' => $itemData['unit_price'],
                    'discount_type' => $itemData['discount_type'] ?? null,
                    'discount_amount' => $itemData['discount_amount'] ?? 0,
                    'tax_type' => $itemData['tax_type'] ?? null,
                    'igst_amount' => $itemData['igst_amount'] ?? 0,
                    'cgst_amount' => $itemData['cgst_amount'] ?? 0,
                    'sgst_amount' => $itemData['sgst_amount'] ?? 0,
                    'total_amount' => $itemData['total_amount'] ?? 0,
                ]);
            }

            // 4. Build Easebuzz payload using frontend values (with HSN fix)
            $items = [];
            foreach ($request->items as $itemData) {
                $inventory = Inventory::where('inventory_id', $itemData['inventory_id'])->first();
                if (!$inventory || empty($inventory->easebuzz_item_id)) {
                    return HttpStatus::unprocessableEntity("Inventory item not synced with Easebuzz. Please sync first.");
                }

                // Map discount type
                $discountType = null;
                if (!empty($itemData['discount_type'])) {
                    $normalized = strtolower(trim($itemData['discount_type']));
                    if ($normalized === 'percentage' || $normalized === 'percent') {
                        $discountType = 'percent';
                    } elseif ($normalized === 'amount') {
                        $discountType = 'amount';
                    }
                }

                $discountValue = (float) ($itemData['discount_amount'] ?? 0);
                $lineTotal = (float) ($itemData['total_amount'] ?? 0);

                $easebuzzItem = [
                    'item_id' => $inventory->easebuzz_item_id,
                    'item_name' => $inventory->item_name,
                    'item_type' => 'Goods',
                    'tax_type' => ($inventory->igst_rate > 0) ? 'taxable' : 'non-taxable',
                    'quantity' => (float) $itemData['quantity'],
                    'amount_per_unit' => number_format((float) $itemData['unit_price'], 2, '.', ''),
                    'tax_percentage' => (string) ($inventory->igst_rate ?? 0),
                    'line_total' => number_format($lineTotal, 2, '.', ''),
                ];

                // HSN code: pad to 4 digits and only include if non-empty
                $hsnCode = trim($inventory->hsn_code ?? '');
                if ($hsnCode !== '') {
                    if (strlen($hsnCode) < 4) {
                        $hsnCode = str_pad($hsnCode, 4, '0', STR_PAD_LEFT);
                    }
                    $easebuzzItem['hsn_sac_code_type'] = 'HSN';
                    $easebuzzItem['hsn_sac_code_value'] = $hsnCode;
                }

                if ($discountValue > 0 && $discountType) {
                    $easebuzzItem['discount_value'] = number_format($discountValue, 2, '.', '');
                    $easebuzzItem['discount_type'] = $discountType;
                }

                $items[] = $easebuzzItem;
            }

            // 5. Addresses and metadata
            $businessAddressData = $business->getPrimaryAddressPerson();
            if (!$businessAddressData) {
                return HttpStatus::unprocessableEntity('Business address not found. Please update your profile.');
            }

            $billingAddress = [
                'address_id' => $business->easebuuzz_id,
                'address_line_1' => $businessAddressData['address_line_1'] ?? '',
                'address_line_2' => $businessAddressData['address_line_2'] ?? '',
                'address_line_3' => $businessAddressData['address_line_3'] ?? '',
                'city' => $businessAddressData['city'] ?? '',
                'state' => $businessAddressData['state'] ?? '',
                'pincode' => $businessAddressData['pin_code'] ?? $businessAddressData['pincode'] ?? '',
                'label' => 'BUSINESS ADDRESS',
            ];

            $customerAddress = $customer->addresses->where('address_type', 'SHIPPING')->first()
                ?? $customer->addresses->where('address_type', 'BOTH')->first();

            if (!$customerAddress) {
                return HttpStatus::unprocessableEntity('Customer shipping address not found. Add a SHIPPING or BOTH address.');
            }

            $shippingAddress = [
                'address_id' => $customerAddress->easebuzz_id ?? $customer->easebuuzz_id,
                'address_line_1' => $customerAddress->address_line_1 ?? '',
                'address_line_2' => $customerAddress->address_line_2 ?? '',
                'address_line_3' => $customerAddress->address_line_3 ?? '',
                'city' => $customerAddress->city ?? '',
                'state' => $customerAddress->state ?? '',
                'pincode' => $customerAddress->pincode ?? '',
                'label' => 'SHIPPING ADDRESS',
            ];

            $placeOfSupply = $this->getStateCode($shippingAddress); // implement accordingly

            $invoicePreference = $business->invoicePreferences->first();
            $dueDate = $invoice->due_date;
            if (!$dueDate && $invoicePreference && $invoicePreference->credit_period) {
                $dueDate = $invoice->invoice_date->copy()->addDays($invoicePreference->credit_period);
            }

            $invoiceNumber = $invoice->invoice_number;
            if (!$invoiceNumber && $invoicePreference) {
                $prefix = $invoicePreference->invoice_prefix ?? 'INV';
                $increment = $invoicePreference->increment_invoice ?? 1;
                $invoiceNumber = $prefix . str_pad($increment, 6, '0', STR_PAD_LEFT);
            }

            $customFields = [];
            if ($invoice->invoice_meta_data) {
                $customFields = [
                    'custom_field_1' => $invoice->invoice_meta_data['custom_field_1'] ?? '',
                    'custom_field_2' => $invoice->invoice_meta_data['custom_field_2'] ?? '',
                    'custom_field_3' => $invoice->invoice_meta_data['custom_field_3'] ?? '',
                    'custom_field_4' => $invoice->invoice_meta_data['custom_field_4'] ?? '',
                    'custom_field_5' => $invoice->invoice_meta_data['custom_field_5'] ?? '',
                ];
            }

            // 6. Call Easebuzz API
            $easebuzzResponse = EasebuzzApi::createInvoice([
                'invoice_number' => $invoiceNumber,
                'supplier_id' => $business->easebuuzz_id,
                'supplier_b2b_id' => $business->b2b_id ?? '',
                'buyer_id' => $customer->easebuuzz_id,
                'buyer_b2b_id' => $customer->bharat_connect_b2b_id ?? '',
                'buyer_gstin' => $customer->gstin ?? '',
                'gst_treatment' => 'B2B',
                'issue_date' => $invoice->invoice_date->format('Y-m-d'),
                'due_date' => $dueDate ? $dueDate->format('Y-m-d') : '',
                'billing_address' => $billingAddress,
                'shipping_address' => $shippingAddress,
                'place_of_supply' => $placeOfSupply,
                'items' => $items,
                'push_to_nbbl' => true,
                'status' => 'issued',
                'internal_remarks' => $invoice->internal_note ?? '',
                'external_remarks' => '',
                'terms_and_conditions' => $invoicePreference->terms_conditions ?? '',
                'custom_fields' => $customFields,
            ]);

            // 7. Handle the JsonResponse returned by EasebuzzApi::createInvoice()
            $responseData = $easebuzzResponse->getData(true);
            $httpStatusCode = $easebuzzResponse->getStatusCode();

            // If HTTP status indicates success (2xx) and our custom "status" flag is true
            if ($httpStatusCode >= 200 && $httpStatusCode < 300 && ($responseData['status'] ?? false)) {
                $invoice->update([
                    'invoice_source' => 'BHARAT_CONNECT',
                    'easebuzz_invoice_id' => $responseData['invoice_id'] ?? ($responseData['data']['invoice_id'] ?? null),
                    'easebuzz_synced_at' => now(),
                ]);

                return HttpStatus::success('Invoice saved and created in Easebuzz.', [
                    'invoice' => $invoice->fresh(['items.inventory']),
                    'easebuzz_response' => $responseData['data'] ?? [],
                ]);
            }

            // If we get here, the API call failed.
            $errorMessage = $responseData['message'] ?? 'Failed to create invoice in Easebuzz.';
            return HttpStatus::badRequest($errorMessage, [
                'error' => $responseData['error'] ?? $responseData,
            ]);
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('EasebuzzInvoice Exception', [
                'error' => $e->getMessage(),
                'line' => $e->getLine(),
                'file' => $e->getFile(),
            ]);
            return HttpStatus::serverError($e);
        }
    }

    public function updateEasebuzzInvoice(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // 1. Validate request – include all frontend calculator fields
            try {
                $request->validate([
                    'invoice_id' => 'required|uuid|exists:sales_invoices,invoice_id',
                    'issue_date' => 'nullable|date',
                    'due_date' => 'nullable|date',
                    'place_of_supply' => 'nullable|string|size:2',
                    'items' => 'required|array|min:1',
                    'items.*.invoice_item_id' => 'required|uuid|exists:invoice_items,invoice_item_id',
                    'items.*.quantity' => 'required|numeric|min:0.01',
                    'items.*.unit_price' => 'required|numeric|min:0',
                    'items.*.discount_type' => 'nullable|string|in:Percentage,Amount,percentage,amount',
                    'items.*.discount_amount' => 'nullable|numeric|min:0',
                    'items.*.tax_type' => 'nullable|string|in:IGST,CGST,SGST,UTGST,NO TAX',
                    'items.*.igst_amount' => 'nullable|numeric|min:0',
                    'items.*.cgst_amount' => 'nullable|numeric|min:0',
                    'items.*.sgst_amount' => 'nullable|numeric|min:0',
                    'items.*.total_amount' => 'nullable|numeric|min:0',
                ]);
            } catch (ValidationException $e) {
                return HttpStatus::unprocessableEntity('Validation error', $e->errors());
            }

            $invoiceId = $request->invoice_id;

            // 2. Get the invoice from database
            $invoice = SalesInvoice::with(['items.inventory', 'customer.addresses'])
                ->where('invoice_id', $invoiceId)
                ->where('business_id', $business->business_id)
                ->first();

            if (!$invoice) {
                return HttpStatus::notFound('Invoice not found.');
            }

            if (empty($invoice->easebuzz_invoice_id)) {
                return HttpStatus::unprocessableEntity('Invoice not synced with Easebuzz yet.');
            }

            $customer = $invoice->customer;
            if (!$customer) {
                return HttpStatus::notFound('Customer not found for this invoice.');
            }

            if (!$customer->counterparty_flag) {
                return HttpStatus::unprocessableEntity('Customer counterparty flag is not enabled.');
            }

            // 3. Update local invoice items with frontend values (keep in sync)
            foreach ($request->items as $itemData) {
                $invoiceItem = InvoiceItem::where('invoice_item_id', $itemData['invoice_item_id'])
                    ->where('invoice_id', $invoice->invoice_id)
                    ->first();

                if (!$invoiceItem) {
                    return HttpStatus::unprocessableEntity("Item {$itemData['invoice_item_id']} does not belong to this invoice.");
                }

                $invoiceItem->update([
                    'quantity' => $itemData['quantity'],
                    'unit_price' => $itemData['unit_price'],
                    'discount_type' => $itemData['discount_type'] ?? null,
                    'discount_amount' => $itemData['discount_amount'] ?? 0,
                    'tax_type' => $itemData['tax_type'] ?? null,
                    'igst_amount' => $itemData['igst_amount'] ?? 0,
                    'cgst_amount' => $itemData['cgst_amount'] ?? 0,
                    'sgst_amount' => $itemData['sgst_amount'] ?? 0,
                    'total_amount' => $itemData['total_amount'] ?? 0,
                ]);
            }

            // Refresh invoice with updated items
            $invoice->refresh();

            // 4. Build Easebuzz update payload directly from frontend data
            $billingAddress = $this->buildBillingAddress($business);
            if ($billingAddress  instanceof \Illuminate\Http\JsonResponse) {
                return $billingAddress;
            }

            $shippingAddress = $this->buildShippingAddress($customer);
            if ($shippingAddress  instanceof \Illuminate\Http\JsonResponse) {
                return $shippingAddress;
            }

            $placeOfSupply = $request->input('place_of_supply');
            if (empty($placeOfSupply)) {
                $placeOfSupply = $this->getStateCode($shippingAddress);
            }

            if (empty($placeOfSupply) || strlen($placeOfSupply) != 2) {
                return HttpStatus::unprocessableEntity(
                    'Place of supply is required and must be a 2-character state code (e.g., MH, KA, DL).'
                );
            }

            $issueDate = $request->input('issue_date', $invoice->invoice_date?->format('Y-m-d') ?: date('Y-m-d'));
            $dueDate = $request->input('due_date', $invoice->due_date?->format('Y-m-d') ?: '');

            $items = [];
            foreach ($request->items as $itemData) {
                $inventory = Inventory::where('inventory_id', $itemData['inventory_id'])->first();
                if (!$inventory || empty($inventory->easebuzz_item_id)) {
                    return HttpStatus::unprocessableEntity("Inventory item not synced with Easebuzz.");
                }

                // Map discount type to Easebuzz format
                $discountType = null;
                if (!empty($itemData['discount_type'])) {
                    $normalized = strtolower(trim($itemData['discount_type']));
                    if (in_array($normalized, ['percentage', 'percent'])) {
                        $discountType = 'percent';
                    } elseif ($normalized === 'amount') {
                        $discountType = 'amount';
                    }
                }

                // HSN code padding
                $hsnCode = trim($inventory->hsn_code ?? '');
                if (!empty($hsnCode) && strlen($hsnCode) < 4) {
                    $hsnCode = str_pad($hsnCode, 4, '0', STR_PAD_LEFT);
                }

                $taxPercentage = (float) ($inventory->igst_rate ?? 0);
                $taxType = $taxPercentage > 0 ? 'taxable' : 'non-taxable';

                $easebuzzItem = [
                    'item_id' => $inventory->easebuzz_item_id,
                    'item_name' => $inventory->item_name,
                    'item_type' => 'Goods',
                    'tax_type' => $taxType,
                    'quantity' => (float) $itemData['quantity'],
                    'amount_per_unit' => (string) $itemData['unit_price'],
                    'tax_percentage' => (string) $taxPercentage,
                    'line_total' => (string) ($itemData['total_amount'] ?? 0),
                ];

                if (!empty($hsnCode)) {
                    $easebuzzItem['hsn_sac_code_type'] = 'HSN';
                    $easebuzzItem['hsn_sac_code_value'] = $hsnCode;
                }

                $discountValue = (float) ($itemData['discount_amount'] ?? 0);
                if ($discountValue > 0 && $discountType) {
                    $easebuzzItem['discount_value'] = (string) $discountValue;
                    $easebuzzItem['discount_type'] = $discountType;
                }

                $items[] = $easebuzzItem;
            }

            $easebuzzStatus = match (strtoupper($invoice->current_status)) {
                'DRAFT' => 'draft',
                default => 'issued',
            };

            // Prepare update payload
            $updatePayload = [
                'gst_treatment' => 'B2B',
                'billing_address' => $billingAddress,
                'shipping_address' => $shippingAddress,
                'items' => $items,
                'additional_charges' => [],
                'internal_remarks' => $request->input('internal_remarks', $invoice->internal_note ?? ''),
                'external_remarks' => $request->input('external_remarks', ''),
                'terms_and_conditions' => $request->input('terms_and_conditions', ''),
                'custom_fields' => (object) ($invoice->invoice_meta_data ?? []),
                'push_to_nbbl' => $request->input('push_to_nbbl', true),
                'current_status' => $easebuzzStatus,
                'issue_date' => $issueDate,
                'due_date' => $dueDate,
                'place_of_supply' => $placeOfSupply,
            ];

            // Optional fields
            if ($request->has('settlement_account_number')) {
                $updatePayload['settlement_account_number'] = $request->settlement_account_number;
            }
            if ($request->has('create_new_virtual_account')) {
                $updatePayload['create_new_virtual_account'] = $request->create_new_virtual_account;
            }
            if ($request->has('virtual_account_number')) {
                $updatePayload['virtual_account_number'] = $request->virtual_account_number;
            }

            // Log::channel('bharat_connect')->info('Updating Easebuzz invoice', [
            //     'easebuzz_invoice_id' => $invoice->easebuzz_invoice_id,
            //     'payload' => $updatePayload,
            // ]);

            // 5. Call Easebuzz API
            $easebuzzResponse = EasebuzzApi::updateInvoice($invoice->easebuzz_invoice_id, $updatePayload);

            $responseData = $easebuzzResponse->getData(true);
            $httpStatusCode = $easebuzzResponse->getStatusCode();

            if ($httpStatusCode >= 200 && $httpStatusCode < 300 && ($responseData['status'] ?? false)) {
                $newLocalStatus = match ($easebuzzStatus) {
                    'draft' => 'DRAFT',
                    'issued' => 'PUBLISHED',
                    default => $invoice->current_status,
                };
                $grandTotal = array_sum(array_column($request->items, 'total_amount'));

                $invoice->update([
                    'invoice_date' => $issueDate,
                    'due_date' => $dueDate,
                    'place_of_supply' => $placeOfSupply,
                    'internal_note' => $updatePayload['internal_remarks'],
                    'seller_info' => $this->buildSellerInfo($business, $billingAddress),
                    'buyer_info' => $this->buildBuyerInfo($customer, $shippingAddress),
                    'current_status' => $newLocalStatus,
                    'total_amount' => $grandTotal,
                ]);

                // ✅ Add logging after successful update
                Log::channel('bharat_connect')->info('Easebuzz invoice update successful', [
                    'easebuzz_invoice_id' => $invoice->easebuzz_invoice_id,
                    'sales_invoice_id' => $invoice->invoice_id,
                    'business_id' => $business->business_id,
                    'customer_id' => $customer->customer_id,
                    'old_status' => $invoice->getOriginal('current_status'),
                    'new_status' => $newLocalStatus,
                    'easebuzz_status_sent' => $easebuzzStatus,
                    'grand_total' => $grandTotal,
                    'issue_date' => $issueDate,
                    'due_date' => $dueDate,
                    'place_of_supply' => $placeOfSupply,
                    'items_count' => count($request->items),
                    'easebuzz_response_code' => $httpStatusCode,
                    'easebuzz_response_message' => $responseData['message'] ?? null,
                ]);

                return HttpStatus::success('Invoice updated successfully in Easebuzz.', [
                    'invoice' => $invoice->fresh(['items.inventory']),
                    // 'easebuzz_response' => $responseData['data'] ?? [],
                ]);
            }

            // If we reach here, the API call failed
            $errorMessage = $responseData['message'] ?? 'Failed to update invoice in Easebuzz.';
            return HttpStatus::badRequest($errorMessage, [
                'error' => $responseData['error'] ?? $responseData,
            ]);
        } catch (\Throwable $e) {
            // Log::channel('bharat_connect')->error('updateEasebuzzInvoice Exception', [
            //     'error' => $e->getMessage(),
            //     'line' => $e->getLine(),
            //     'file' => $e->getFile(),
            // ]);
            return HttpStatus::serverError($e);
        }
    }

    // Helper methods to keep code clean
    private function buildBillingAddress($business)
    {
        $businessAddressData = $business->getPrimaryAddressPerson();
        if (!$businessAddressData) {
            return HttpStatus::unprocessableEntity('Business address not found.');
        }

        $billingAddress = [
            'address_id' => $business->easebuuzz_id,
            'address_line_1' => $businessAddressData['address_line_1'] ?? '',
            'address_line_2' => $businessAddressData['address_line_2'] ?? '',
            'address_line_3' => $businessAddressData['address_line_3'] ?? '',
            'city' => $businessAddressData['city'] ?? '',
            'state' => $businessAddressData['state'] ?? '',
            'pincode' => $businessAddressData['pin_code'] ?? $businessAddressData['pincode'] ?? '',
            'label' => 'BUSINESS ADDRESS',
        ];

        if (
            empty($billingAddress['address_line_1']) || empty($billingAddress['city']) ||
            empty($billingAddress['state']) || empty($billingAddress['pincode'])
        ) {
            return HttpStatus::unprocessableEntity('Business address is incomplete.');
        }

        return $billingAddress;
    }

    private function buildShippingAddress($customer)
    {
        $customerAddress = $customer->addresses->where('address_type', 'SHIPPING')->first()
            ?? $customer->addresses->where('address_type', 'BOTH')->first();

        if (!$customerAddress) {
            return HttpStatus::unprocessableEntity('Customer shipping address not found.');
        }

        $shippingAddress = [
            'address_id' => $customerAddress->easebuzz_id ?? $customer->easebuuzz_id,
            'address_line_1' => $customerAddress->address_line_1 ?? '',
            'address_line_2' => $customerAddress->address_line_2 ?? '',
            'address_line_3' => $customerAddress->address_line_3 ?? '',
            'city' => $customerAddress->city ?? '',
            'state' => $customerAddress->state ?? '',
            'pincode' => $customerAddress->pincode ?? '',
            'label' => 'SHIPPING ADDRESS',
        ];

        if (
            empty($shippingAddress['address_line_1']) || empty($shippingAddress['city']) ||
            empty($shippingAddress['state']) || empty($shippingAddress['pincode'])
        ) {
            return HttpStatus::unprocessableEntity('Customer shipping address is incomplete.');
        }

        return $shippingAddress;
    }

    private function buildSellerInfo($business, array $billingAddress): array
    {
        return [
            'business_id' => $business->business_id,
            'business_name' => $business->business_name,
            'trade_name' => $business->trade_name,
            'easebuuzz_id' => $business->easebuuzz_id,
            'b2b_id' => $business->b2b_id,
            'gstin' => $business->gstin,
            'primary_email' => $business->primary_email,
            'bank_linked_mobile' => $business->bank_linked_mobile,
            'billing_address' => $billingAddress,
        ];
    }

    private function buildBuyerInfo($customer, array $shippingAddress): array
    {
        return [
            'customer_id' => $customer->customer_id,
            'customer_name' => $customer->customer_name,
            'easebuuzz_id' => $customer->easebuuzz_id,
            'bharat_connect_b2b_id' => $customer->bharat_connect_b2b_id,
            'gstin' => $customer->gstin,
            'email' => $customer->email,
            'phone' => $customer->phone,
            'shipping_address' => $shippingAddress,
        ];
    }
    /**
     * Get state code from address
     */
    private function getStateCode($address)
    {
        $stateName = $address['state'] ?? '';

        $state = MasterState::where('state_name', 'LIKE', "%{$stateName}%")
            ->orWhere('state_code', $stateName)
            ->first();

        return $state ? $state->state_code : 'MH';
    }

    public function confirmPurchase(Request $request, $businessId, $id)
    {
        try {
            Log::channel('bharat_connect')->info('=== confirmPurchase START ===', [
                'business_id' => $businessId,
                'invoice_id'  => $id,
                'input'       => $request->all(),
            ]);

            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Get the authenticated business's Easebuzz ID
            $authenticatedEasebuzzId = $business->easebuuzz_id ?? null;
            if (!$authenticatedEasebuzzId) {
                return HttpStatus::badRequest('Authenticated business has no Easebuzz ID.');
            }

            // 2. Validate input
            $validated = $request->validate([
                'status'                  => 'required|in:Accepted,Rejected,Returned',
                'remarks_description'     => 'required_if:status,Returned|string|nullable',
                'expected_invoice_amount' => 'required_if:status,Returned|numeric|nullable',
            ], [
                'status.required'                     => 'Invoice status is required.',
                'status.in'                           => 'Status must be Accepted, Rejected, or Returned.',
                'remarks_description.required_if'     => 'Remarks description is required when returning an invoice.',
                'expected_invoice_amount.required_if' => 'Expected invoice amount is required when returning an invoice.',
                'expected_invoice_amount.numeric'     => 'Expected invoice amount must be a number.',
            ]);

            // 3. Find invoice (must belong to this buyer_business_id)
            $purchase = PurchaseInvoice::where('buyer_business_id', $businessId)
                ->where(function ($query) use ($id) {
                    $query->where('easebuzz_purchaseinvoices_id', $id)
                        ->orWhere('purchase_invoice_number', $id);
                })
                ->first();

            // Fallback: prefix match on easebuzz ID (still bound to buyer)
            if (!$purchase) {
                $purchase = PurchaseInvoice::where('buyer_business_id', $businessId)
                    ->where('easebuzz_purchaseinvoices_id', 'LIKE', $id . '%')
                    ->first();
                if ($purchase) {
                    Log::channel('bharat_connect')->info('Invoice found using prefix match', [
                        'request_id' => $id,
                        'stored_id'  => $purchase->easebuzz_purchaseinvoices_id,
                    ]);
                }
            }

            if (!$purchase) {
                return HttpStatus::notFound('Invoice not found for this business.');
            }

            // 4. Only allow confirmation if current status is "issued"
            $currentStatusLower = strtolower($purchase->current_status ?? '');
            if ($currentStatusLower !== 'issued') {
                return HttpStatus::badRequest(
                    'Invoice confirmation is only allowed when current status is "issued". ' .
                        'Current status: ' . $purchase->current_status
                );
            }

            // 5. Decode seller/buyer info (safe)
            $seller = is_string($purchase->seller_info) ? json_decode($purchase->seller_info, true) : $purchase->seller_info;
            $buyer  = is_string($purchase->buyer_info)  ? json_decode($purchase->buyer_info, true)  : $purchase->buyer_info;

            $buyerEasebuzzIdFromInvoice = $buyer['business_id'] ?? null;
            // Extra safety: ensure the authenticated business matches the invoice buyer
            if ($authenticatedEasebuzzId !== $buyerEasebuzzIdFromInvoice) {
                Log::channel('bharat_connect')->error('Permission denied', [
                    'authenticated' => $authenticatedEasebuzzId,
                    'invoice_buyer' => $buyerEasebuzzIdFromInvoice,
                ]);
                return HttpStatus::forbidden('You are not the buyer of this invoice.');
            }

            $sellerEasebuzzId = $seller['business_id'] ?? null;
            if (!$sellerEasebuzzId) {
                return HttpStatus::badRequest('Supplier Easebuzz ID missing in invoice.');
            }

            // 6. Build payload
            $payload = [
                'easebuzz_invoice_id' => $purchase->easebuzz_purchaseinvoices_id,
                'supplier_id'         => $sellerEasebuzzId,
                'buyer_id'            => $authenticatedEasebuzzId,
                'invoice_number'      => $purchase->purchase_invoice_number,
                'current_status'      => $currentStatusLower, // will be "issued"
                'new_status'          => $validated['status'],
                'invoice_amount'      => (string) $purchase->total_amount,
                'buyer_gstin'         => $buyer['gstin'] ?? null,
                'push_to_nbbl'        => false,
            ];

            if ($validated['status'] === 'Returned') {
                $payload['remarks_description']     = $validated['remarks_description'];
                $payload['expected_invoice_amount'] = (string) $validated['expected_invoice_amount'];
            }

            Log::channel('bharat_connect')->info('Payload sent to Purchaseconfirm', $payload);

            // 7. Call Easebuzz API
            $result = EasebuzzApi::Purchaseconfirm($payload);
            Log::channel('bharat_connect')->info('Easebuzz response', $result);

            // 8. Update local invoice on success
            if ($result['success']) {
                $purchase->current_status = $validated['status'];
                $purchase->save();
                Log::channel('bharat_connect')->info('Local invoice updated', [
                    'invoice_number' => $purchase->purchase_invoice_number,
                    'new_status'     => $validated['status'],
                ]);
                return HttpStatus::success($result['message'], [
                    'invoice' => $purchase->fresh('items'),
                ]);
            }

            // 9. API returned an error
            return HttpStatus::badRequest($result['message']);
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('Exception in confirmPurchase', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return HttpStatus::serverError($e);
        }
    }
}
