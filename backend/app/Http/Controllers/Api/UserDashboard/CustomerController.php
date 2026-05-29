<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use App\Helpers\Response\HttpStatus;
use Illuminate\Http\Request;
use App\Models\{Customer, BusinessProfile, UqcsMaster, CustomerAddress, SalesInvoice, InvoiceItem, SalesInvoiceLifecycle, Inventory, InvoicePreference, Program};
use App\Helpers\ThirdParty\EasebuzzApi;
use App\Helpers\Validation\CustomerValidator;
use Illuminate\Support\Facades\{Log, Validator, DB};
use Illuminate\Support\Arr;
use Carbon\Carbon;
use Exception;
use App\Http\Traits\AuthenticatesBusiness;

class CustomerController extends Controller
{
    use AuthenticatesBusiness;

    public function createCustomer(Request $request, $businessId)
    {
        try {

            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            if (($validation = CustomerValidator::validateCreateCustomer($request)) !== true) {
                return HttpStatus::badRequest($validation);
            }

            $gstin = strtoupper(trim($request->gstin ?? ''));

            $customer = Customer::updateOrCreate(
                [
                    'business_id' => $businessId,
                    'gstin' => $gstin
                ],
                [
                    'bharat_connect_b2b_id' => $request->bharat_connect_b2b_id ?? null,
                    'customer_name' => $request->customer_name,
                    'email' => $request->email,
                    'phone' => $request->phone,
                    'counterparty_flag' => false,
                    'easebuuzz_id' => $request->easebuuzz_id ?? null
                ]
            );

            CustomerAddress::updateOrCreate(
                [
                    'customer_id' => $customer->customer_id
                ],
                [
                    'address_line_1' => $request->address_line_1,
                    'address_line_2' => $request->address_line_2,
                    'address_line_3' => $request->address_line_3,
                    'city' => $request->city,
                    'state' => $request->state,
                    'pincode' => $request->pincode,
                    'country' => $request->country ?? 'India',
                    'address_type' => $request->address_type ?? 'billing',
                ]
            );

            return HttpStatus::success('Customer saved successfully.', [
                'customer' => $customer->load('addresses')
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * Create a draft invoice (with customer create/update and auto‑mapping)
     */
    public function createDraft(Request $request, $businessId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $validation = CustomerValidator::validateCreateDraft($request, $business);
        if ($validation !== true) {
            return HttpStatus::badRequest($validation);
        }

        try {
            return DB::transaction(function () use ($request, $business) {
                $data = $request->only([
                    'program_id',
                    'invoice_number',
                    'invoice_date',
                    'due_date',
                    'credit_period',
                    'customer_data',
                    'address',
                ]);

                $preference = InvoicePreference::where('business_id', $business->business_id)->firstOrFail();

                $invoiceDate = Carbon::parse($data['invoice_date']);
                if (!empty($data['due_date'])) {
                    $dueDate = Carbon::parse($data['due_date']);
                    $creditPeriod = $invoiceDate->diffInDays($dueDate);
                } else {
                    $creditPeriod = (int) ($data['credit_period'] ?? 0);
                    $dueDate = $invoiceDate->copy()->addDays($creditPeriod);
                }

                $program = Program::where('program_id', $data['program_id'])->firstOrFail();
                $programReferenceNo = $program->program_code . '-' . $data['invoice_number'];

                $existingInvoice = SalesInvoice::where('business_id', $business->business_id)
                    ->where('invoice_number', $data['invoice_number'])
                    ->exists();

                if ($existingInvoice) {
                    return HttpStatus::conflict(
                        'Invoice number already exists for this business. Please use a unique invoice number.'
                    );
                }

                $cust = $data['customer_data'];
                $addr = $data['address'];

                // Check for existing customer by name and GSTIN
                $existingCustomer = Customer::with('addresses')
                    ->where('business_id', $business->business_id)
                    ->where('customer_name', $cust['customer_name'] ?? '')
                    ->where(function ($q) use ($cust) {
                        if (!empty($cust['gstin'])) {
                            $q->where('gstin', $cust['gstin']);
                        } else {
                            $q->whereNull('gstin');
                        }
                    })
                    ->first();

                if ($existingCustomer && empty($cust['customer_id'])) {
                    return HttpStatus::conflict(
                        'Customer already exists. Please search from existing customer.',
                        ['customer' => $existingCustomer]
                    );
                }

                // ---------- CREATE OR UPDATE CUSTOMER (NO AUTO‑MAPPING) ----------
                if (!empty($cust['customer_id'])) {
                    // Update existing customer
                    $customer = Customer::where('customer_id', $cust['customer_id'])
                        ->where('business_id', $business->business_id)
                        ->first();

                    if (!$customer) {
                        return HttpStatus::badRequest('Customer not found or does not belong to your business.');
                    }

                    $updateData = [];
                    if (array_key_exists('customer_name', $cust)) $updateData['customer_name'] = $cust['customer_name'];
                    if (array_key_exists('gstin', $cust)) $updateData['gstin'] = $cust['gstin'];
                    if (array_key_exists('email', $cust)) $updateData['email'] = $cust['email'];
                    if (array_key_exists('phone', $cust)) $updateData['phone'] = $cust['phone'];

                    // NEVER overwrite b2b_id or easebuzz_id with empty/null values
                    if (array_key_exists('b2b_id', $cust) && !is_null($cust['b2b_id']) && $cust['b2b_id'] !== '') {
                        $updateData['bharat_connect_b2b_id'] = $cust['b2b_id'];
                    }
                    if (array_key_exists('easebuzz_id', $cust) && !is_null($cust['easebuzz_id']) && $cust['easebuzz_id'] !== '') {
                        $updateData['easebuuzz_id'] = $cust['easebuzz_id'];
                    }

                    if (!empty($updateData)) {
                        $customer->update($updateData);
                    }

                    $customer->refresh();
                } else {
                    // Create new customer
                    $customer = Customer::create([
                        'business_id' => $business->business_id,
                        'customer_name' => $cust['customer_name'],
                        'gstin' => $cust['gstin'],
                        'email' => $cust['email'] ?? null,
                        'phone' => $cust['phone'] ?? null,
                        'bharat_connect_b2b_id' => $cust['b2b_id'] ?? null,
                        'easebuuzz_id' => $cust['easebuzz_id'] ?? null,
                    ]);
                }

                // ---------- ADDRESS HANDLING ----------
                if (!empty($addr['address_id'])) {
                    $address = CustomerAddress::where('address_id', $addr['address_id'])
                        ->where('customer_id', $customer->customer_id)
                        ->first();

                    if (!$address) {
                        return HttpStatus::notFound('Address not found with provided details');
                    }

                    $addressUpdateData = [];
                    if (array_key_exists('address_line_1', $addr)) $addressUpdateData['address_line_1'] = $addr['address_line_1'];
                    if (array_key_exists('address_line_2', $addr)) $addressUpdateData['address_line_2'] = $addr['address_line_2'];
                    if (array_key_exists('address_line_3', $addr)) $addressUpdateData['address_line_3'] = $addr['address_line_3'];
                    if (array_key_exists('city', $addr)) $addressUpdateData['city'] = $addr['city'];
                    if (array_key_exists('state', $addr)) $addressUpdateData['state'] = $addr['state'];
                    if (array_key_exists('pincode', $addr)) $addressUpdateData['pincode'] = $addr['pincode'];
                    if (array_key_exists('country', $addr)) $addressUpdateData['country'] = $addr['country'];
                    if (array_key_exists('address_type', $addr)) $addressUpdateData['address_type'] = $addr['address_type'];

                    if (!empty($addressUpdateData)) {
                        $address->update($addressUpdateData);
                    }
                } else {
                    $address = CustomerAddress::create([
                        'customer_id' => $customer->customer_id,
                        'easebuzz_id' => $addr['easebuzz_id'] ?? null,
                        'address_line_1' => $addr['address_line_1'] ?? '',
                        'address_line_2' => $addr['address_line_2'] ?? '',
                        'address_line_3' => $addr['address_line_3'] ?? null,
                        'city' => $addr['city'] ?? '',
                        'state' => $addr['state'] ?? '',
                        'pincode' => $addr['pincode'] ?? '',
                        'country' => $addr['country'] ?? 'India',
                        'address_type' => $addr['address_type'] ?? 'both',
                    ]);
                }

                // Load customer with addresses for full response
                $customer->load('addresses');

                // ---------- INVOICE METADATA ----------
                $invoiceMetaData = array_filter([
                    'invoice_notes' => $preference->invoice_notes ?? null,
                    'terms_conditions' => $preference->terms_conditions ?? null,
                    'signatory_sign' => $preference->signatory_sign
                        ? asset('storage/' . $preference->signatory_sign)
                        : null,
                ]);

                // ---------- CREATE DRAFT INVOICE ----------
                $invoice = SalesInvoice::create([
                    'business_id' => $business->business_id,
                    'customer_id' => $customer->customer_id,
                    'program_id' => $program->program_id,
                    'invoice_number' => $data['invoice_number'],
                    'program_reference_no' => $programReferenceNo,
                    'invoice_type' => 'DRAFT',
                    'invoice_date' => $invoiceDate,
                    'due_date' => $dueDate,
                    'credit_period_days' => $creditPeriod,
                    'place_of_supply' => $preference->place_of_supply,
                    'seller_info' => [
                        'business_id' => $business->business_id,
                        'gstin' => $business->gstin,
                        'business_name' => $business->business_name,
                        'b2b_id' => $business->b2b_id,
                        'easebuuzz_id' => $business->easebuuzz_id,
                        'address' => $business->primary_address,
                        'email' => $business->primary_email,
                        'phone' => $business->bank_linked_mobile,
                    ],
                    'buyer_info' => [
                        'customer_name' => $customer->customer_name,
                        'gstin' => $customer->gstin,
                        'email' => $customer->email,
                        'phone' => $customer->phone,
                        'b2b_id' => $customer->bharat_connect_b2b_id,
                        'easebuuzz_id' => $customer->easebuuzz_id,
                        'address' => $address->toArray(),
                    ],
                    'authorised_sign_details' => $preference->signatory_name,
                    'invoice_meta_data' => !empty($invoiceMetaData) ? $invoiceMetaData : null,
                    'bank_details' => $preference->bank_details,
                    'current_status' => 'DRAFT',
                    'invoice_source' => 'BIZHUBINDIA',
                    'last_action_at' => now(),
                    'subtotal' => 0,
                    'tax_amount' => 0,
                    'total_amount' => 0,
                    'allow_manual_payment' => false,
                    'allow_partial_payment' => false,
                ]);

                // ---------- LIFECYCLE ----------
                $lifecycleMetadata = [
                    'updated_via' => 'WEB',
                    'step' => 1,
                    'invoice_number' => $invoice->invoice_number,
                ];

                $lifecycle = SalesInvoiceLifecycle::create([
                    'invoice_id' => $invoice->invoice_id,
                    'status_tag' => 'DRAFT_CREATED',
                    'action_by' => 'SELLER',
                    'action_by_id' => $business->business_id,
                    'remarks' => 'Draft invoice created',
                    'metadata' => $lifecycleMetadata,
                ]);

                // ---------- RESPONSE (returns full customer data) ----------
                $responseData = [
                    'customer' => $customer->toArray(),  // All customer fields + addresses (via load)
                    'invoice_id' => $invoice->invoice_id,
                    'signatory_sign_url' => $preference->signatory_sign
                        ? asset('storage/' . $preference->signatory_sign)
                        : null,
                    'lifecycle' => $lifecycle,
                ];

                return HttpStatus::created('Draft invoice created successfully', $responseData);
            });
        } catch (Exception $e) {
            Log::error('Failed to create draft invoice: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);
            return HttpStatus::serverError('Failed to create draft invoice: ' . $e->getMessage());
        }
    }

    // Get Draft Invoice
    public function getDraft(Request $request, $businessId, $invoiceId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Fetch invoice using correct business_id
            $invoice = SalesInvoice::with([
                'items.inventory',
                'lifecycles',
                'customer',
            ])
                ->where('invoice_id', $invoiceId)
                ->where('business_id', $businessId)
                ->first();

            if (!$invoice) {
                return HttpStatus::notFound('Invoice not found');
            }

            return HttpStatus::success('Invoice fetched successfully', [
                'invoice' => $invoice
            ]);
        } catch (\Throwable $e) {

            Log::error('Error fetching invoice draft', [
                'invoice_id' => $invoiceId,
                'business_id' => $businessId,
                'error' => $e->getMessage(),
            ]);

            return HttpStatus::serverError('Something went wrong while fetching invoice');
        }
    }

    public function getAllInvoices(Request $request, $businessId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $query = SalesInvoice::where('business_id', $businessId);

        //search
        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhere('program_reference_no', 'like', "%{$search}%")
                    ->orWhere('buyer_info->customer_name', 'like', "%{$search}%");
            });
        }
        //filter
        if ($request->filled('invoice_type')) {
            $query->where('invoice_type', $request->invoice_type);
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        if ($request->filled('current_status')) {
            $query->where('current_status', $request->current_status);
        }

        if ($request->filled('from_date') && $request->filled('to_date')) {
            $query->whereBetween('invoice_date', [
                $request->from_date,
                $request->to_date
            ]);
        }

        $perPage = (int) $request->input('per_page', 10);

        $invoices = $query
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);

        return HttpStatus::success(
            'Invoices fetched successfully',
            $invoices->toArray()
        );
    }

    public function customerCreateUpdate(Request $request, $businessId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);

        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        try {

            // Validation
            $validator = CustomerValidator::validateCreateCustomer($request);

            if ($validator !== true) {
                return HttpStatus::badRequest($validator);
            }

            $data = $request->only([
                'customer_id',
                'customer_data',
                'address',
            ]);

            $cust = $data['customer_data'] ?? [];

            $customer = null;

            // GST verification message
            $Message = 'Not Verified';

            if (!empty($cust['gstin'])) {

                $gstBusiness = BusinessProfile::where('gstin', $cust['gstin'])
                    ->first();

                if ($gstBusiness && $gstBusiness->verification_status === 'verified') {

                    $Message = 'Verified';
                }
            }

            // Update customer
            if (!empty($data['customer_id'])) {

                $customer = Customer::where('customer_id', $data['customer_id'])
                    ->where('business_id', $businessId)
                    ->first();
            }

            // Update existing customer
            if ($customer) {

                $customer->update([
                    'customer_name'          => $cust['customer_name'] ?? $customer->customer_name,
                    'gstin'                  => $cust['gstin'] ?? $customer->gstin,
                    'email'                  => $cust['email'] ?? $customer->email,
                    'phone'                  => $cust['phone'] ?? $customer->phone,
                    'bharat_connect_b2b_id' => $cust['b2b_id'] ?? $customer->bharat_connect_b2b_id,
                    'easebuuzz_id'           => $cust['easebuuzz_id'] ?? $customer->easebuuzz_id,
                ]);

            } else {

                // Create customer
                $customer = Customer::create([
                    'business_id'            => $businessId,
                    'customer_name'          => $cust['customer_name'] ?? null,
                    'gstin'                  => $cust['gstin'] ?? null,
                    'email'                  => $cust['email'] ?? null,
                    'phone'                  => $cust['phone'] ?? null,
                    'bharat_connect_b2b_id' => $cust['b2b_id'] ?? null,
                    'easebuuzz_id'           => $cust['easebuuzz_id'] ?? null,
                ]);
            }

            // Address create/update
            if (!empty($data['address'])) {

                $addr = $data['address'];

                $address = null;

                if (!empty($addr['address_id'])) {

                    $address = CustomerAddress::where('address_id', $addr['address_id'])
                        ->where('customer_id', $customer->customer_id)
                        ->first();
                }

                // Update address
                if ($address) {

                    $address->update([
                        'address_line_1' => $addr['address_line_1'] ?? $address->address_line_1,
                        'address_line_2' => $addr['address_line_2'] ?? $address->address_line_2,
                        'address_line_3' => $addr['address_line_3'] ?? $address->address_line_3,
                        'city'           => $addr['city'] ?? $address->city,
                        'state'          => $addr['state'] ?? $address->state,
                        'pincode'        => $addr['pincode'] ?? $address->pincode,
                        'country'        => $addr['country'] ?? $address->country,
                        'address_type'   => $addr['address_type'] ?? $address->address_type,
                    ]);

                } else {

                    // Create address
                    CustomerAddress::create([
                        'customer_id'    => $customer->customer_id,
                        'easebuzz_id'    => $addr['easebuzz_id'] ?? null,
                        'address_line_1' => $addr['address_line_1'] ?? null,
                        'address_line_2' => $addr['address_line_2'] ?? null,
                        'address_line_3' => $addr['address_line_3'] ?? null,
                        'city'           => $addr['city'] ?? null,
                        'state'          => $addr['state'] ?? null,
                        'pincode'        => $addr['pincode'] ?? null,
                        'country'        => $addr['country'] ?? 'India',
                        'address_type'   => $addr['address_type'] ?? 'both',
                    ]);
                }
            }

            $customer->load('addresses');

            return HttpStatus::success(
                (!empty($data['customer_id'])
                    ? 'Customer updated successfully'
                    : 'Customer created successfully')
                . ' - ' . $Message,
                $customer->toArray()
            );

        } catch (Exception $e) {

            return HttpStatus::serverError($e->getMessage());
        }
    }


    public function createCustomerAddress(Request $request, $businessId, $customerId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Check customer exists for this business
            $customer = Customer::where('customer_id', $customerId)
                ->where('business_id', $businessId)
                ->firstOrFail();

            // Validate request (your existing validator)
            $validator = CustomerValidator::validateAddress($request);
            if ($validator !== true) {
                return HttpStatus::badRequest($validator);
            }

            // Get cleaned input (after trim & validation)
            $input = $request->only([
                'address_line_1',
                'address_line_2',
                'address_line_3',
                'city',
                'state',
                'pincode',
                'country',
                'address_type'
            ]);

            // Create address
            $address = CustomerAddress::create([
                'customer_id'    => $customer->customer_id,
                'address_line_1' => $input['address_line_1'],
                'address_line_2' => $input['address_line_2'],
                'address_line_3' => $input['address_line_3'] ?? null,
                'city'           => $input['city'],
                'state'          => $input['state'],
                'pincode'        => $input['pincode'],
                'country'        => $input['country'] ?? 'India',
                'address_type'   => $input['address_type'] ?? 'both',
            ]);

            return HttpStatus::success('Customer address created successfully', [
                'address' => $address,
            ]);
        } catch (Exception $e) {
            Log::error('Create Customer Address Error', [
                'message' => $e->getMessage()
            ]);
            return HttpStatus::serverError('Something went wrong');
        }
    }

    // Add Invoice Item
    public function CreateInvoiceItem(Request $request, $businessId, $invoiceId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        // Get the invoice
        $invoice = SalesInvoice::where('invoice_id', $invoiceId)
            ->where('business_id', $businessId)
            ->first();

        if (!$invoice) {
            return HttpStatus::notFound('Invoice not found');
        }

        // Validate the request
        $validation = CustomerValidator::validateItem($request);
        if ($validation !== true) {
            return HttpStatus::badRequest($validation);
        }

        $data = $request->only([
            'inventory_id',
            'invoice_item_id',
            'item_name',
            'sku_item',
            'hsn_code',
            'unit_price',
            'igst_rate',
            'cgst_rate',
            'sgst_rate',
            'unit_of_measure',
            'quantity',
            'discount_type',
            'discount_amount',
            'tax_type',
            'igst_amount',
            'cgst_amount',
            'sgst_amount',
            'total_amount',
        ]);

        // ---------------- Round all decimal values ----------------
        foreach (
            [
                'unit_price',
                'igst_rate',
                'cgst_rate',
                'sgst_rate',
                'discount_amount',
                'igst_amount',
                'cgst_amount',
                'sgst_amount',
                'total_amount'
            ] as $field
        ) {
            $data[$field] = isset($data[$field]) ? round($data[$field], 2) : 0;
        }

        try {
            // ---------------- Duplicate SKU + Name Check ----------------
            $skuExists = Inventory::where('business_id', $business->business_id)
                ->where('sku_item', $data['sku_item'])
                ->where('item_name', $data['item_name'])
                ->when(!empty($data['inventory_id']), function ($q) use ($data) {
                    $q->where('inventory_id', '!=', $data['inventory_id']);
                })
                ->first();

            if ($skuExists) {
                return HttpStatus::conflict('Inventory already exists with same SKU and name', [
                    'inventory' => $skuExists
                ]);
            }

            // ---------------- Inventory Logic ----------------
            if (!empty($data['inventory_id'])) {
                $inventory = Inventory::where('inventory_id', $data['inventory_id'])
                    ->where('business_id', $invoice->business_id)
                    ->first();

                if (!$inventory) {
                    return HttpStatus::notFound('Inventory not found');
                }

                $inventory->update([
                    'item_name'       => $data['item_name'],
                    'sku_item'       => $data['sku_item'],
                    'hsn_code'        => $data['hsn_code'],
                    'unit_price'      => $data['unit_price'],
                    'igst_rate'       => $data['igst_rate'],
                    'cgst_rate'       => $data['cgst_rate'],
                    'sgst_rate'       => $data['sgst_rate'],
                    'unit_of_measure' => $data['unit_of_measure'],
                    'updated_by'      => $invoice->business_id,
                ]);
            } else {
                $inventory = Inventory::create([
                    'business_id'     => $business->business_id,
                    'item_name'       => $data['item_name'],
                    'sku_item'       => $data['sku_item'],
                    'hsn_code'        => $data['hsn_code'],
                    'unit_price'      => $data['unit_price'],
                    'igst_rate'       => $data['igst_rate'],
                    'cgst_rate'       => $data['cgst_rate'],
                    'sgst_rate'       => $data['sgst_rate'],
                    'unit_of_measure' => $data['unit_of_measure'],
                    'created_by'      => $invoice->business_id,
                    'updated_by'      => $invoice->business_id,
                ]);
            }

            // ---------------- Invoice Item Logic ----------------
            if (!empty($data['invoice_item_id'])) {
                $item = InvoiceItem::where('invoice_item_id', $data['invoice_item_id'])
                    ->where('invoice_id', $invoice->invoice_id)
                    ->first();

                if (!$item) {
                    return HttpStatus::notFound('Invoice item not found');
                }

                $item->update([
                    'inventory_id'    => $inventory->inventory_id,
                    'quantity'        => $data['quantity'],
                    'unit_price'      => $data['unit_price'],
                    'discount_type'   => $data['discount_type'],
                    'discount_amount' => $data['discount_amount'],
                    'tax_type'        => $data['tax_type'],
                    'igst_amount'     => $data['igst_amount'],
                    'cgst_amount'     => $data['cgst_amount'],
                    'sgst_amount'     => $data['sgst_amount'],
                    'total_amount'    => $data['total_amount'],
                ]);
            } else {
                $item = InvoiceItem::create([
                    'invoice_id'      => $invoice->invoice_id,
                    'inventory_id'    => $inventory->inventory_id,
                    'quantity'        => $data['quantity'],
                    'unit_price'      => $data['unit_price'],
                    'discount_type'   => $data['discount_type'],
                    'discount_amount' => $data['discount_amount'],
                    'tax_type'        => $data['tax_type'],
                    'igst_amount'     => $data['igst_amount'],
                    'cgst_amount'     => $data['cgst_amount'],
                    'sgst_amount'     => $data['sgst_amount'],
                    'total_amount'    => $data['total_amount'],
                ]);
            }

            $action = !empty($data['invoice_item_id']) ? 'updated' : 'created';

            // ---------------- Auto sync with Easebuzz ----------------
            $syncResult = null;
            if (!empty($inventory->easebuzz_item_id)) {
                $syncResult = [
                    'synced' => true,
                    'message' => 'Inventory already synced with Easebuzz',
                    'easebuzz_item_id' => $inventory->easebuzz_item_id
                ];
            } else {
                // Call sync inventory method
                $syncResult = $this->syncInventoryWithEasebuzz($inventory, $business);
            }

            return HttpStatus::success("Inventory and invoice item {$action} successfully", [
                'inventory' => $inventory,
                'item'      => $item,
                'easebuzz_sync' => $syncResult
            ]);
        } catch (\Throwable $e) {
            Log::error('CreateInvoiceItem Error', [
                'message' => $e->getMessage(),
                'line'    => $e->getLine(),
                'file'    => $e->getFile(),
                'trace'   => $e->getTraceAsString(),
            ]);

            return HttpStatus::serverError('Something went wrong: ' . $e->getMessage());
        }
    }

    /**
     * Helper method to sync inventory with Easebuzz
     */
    private function syncInventoryWithEasebuzz($inventory, $business)
    {
        try {
            if (empty($business->easebuuzz_id)) {
                return [
                    'synced' => false,
                    'message' => 'Easebuzz is not linked to this business'
                ];
            }

            $unitOfMeasure = strtolower(trim($inventory->unit_of_measure ?? ''));

            $uqc = UqcsMaster::whereRaw('LOWER(quantity_description) = ?', [$unitOfMeasure])
                ->orWhereRaw('LOWER(uqc_code) = ?', [$unitOfMeasure])
                ->first();

            if (!$uqc) {
                $uqc = UqcsMaster::where('uqc_code', 'OTH')->first();
            }

            if (!$uqc) {
                return [
                    'synced' => false,
                    'message' => 'UQC configuration missing'
                ];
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

                    return [
                        'synced' => true,
                        'message' => 'Inventory synced with Easebuzz successfully',
                        'easebuzz_item_id' => $itemId
                    ];
                }
            }

            return [
                'synced' => false,
                'message' => 'Failed to sync with Easebuzz',
                'response' => $easebuzzResponse
            ];
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('syncInventoryWithEasebuzz Exception', [
                'inventory_id' => $inventory->inventory_id,
                'error' => $e->getMessage(),
                'line'  => $e->getLine(),
                'file'  => $e->getFile(),
            ]);

            return [
                'synced' => false,
                'message' => 'Error during sync: ' . $e->getMessage()
            ];
        }
    }

    public function getInvoiceIteming(Request $request, $businessId, $invoiceId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Validate invoice
            $invoice = SalesInvoice::where('invoice_id', $invoiceId)
                ->where('business_id', $businessId)
                ->first();

            if (!$invoice) {
                return HttpStatus::notFound('Invoice not found');
            }

            // Fetch invoice items with inventory
            $items = InvoiceItem::with('inventory')
                ->where('invoice_id', $invoice->invoice_id)->get();

            return HttpStatus::success('Invoice items fetched successfully', [
                'items'  => $items
            ]);
        } catch (\Throwable $e) {
            Log::error('Get Invoice Items Error', ['message' => $e->getMessage()]);
            return HttpStatus::serverError('Something went wrong');
        }
    }

    public function removeItem(Request $request, $businessId, $invoiceItemId)
    {

        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $item = InvoiceItem::where('invoice_item_id', $invoiceItemId)->first();
        if (!$item) {
            return HttpStatus::notFound('Invoice item not found');
        }

        $invoice = SalesInvoice::where('invoice_id', $item->invoice_id)
            ->where('business_id', $businessId)
            ->first();

        if (!$invoice) {
            return HttpStatus::notFound('Invoice not found');
        }

        if ($invoice->invoice_locked === true) {
            return HttpStatus::badRequest('Published invoice cannot be edited');
        }

        // Optional: trim string values in invoice_totals
        if ($request->filled('invoice_totals') && is_array($request->invoice_totals)) {
            foreach ($request->invoice_totals as $key => $value) {
                if (is_string($value)) {
                    $request->invoice_totals[$key] = trim($value);
                }
            }
        }

        DB::beginTransaction();

        try {
            $item->delete();

            // Update invoice totals if provided by frontend
            if ($request->filled('invoice_totals')) {
                $invoice->update(
                    Arr::only($request->invoice_totals, [
                        'total_amount',
                        'total_igst_amount',
                        'total_cgst_amount',
                        'total_sgst_amount',
                        'final_amount',
                        'tax_type',
                        'discount_type',
                        'discount_amount',
                    ])
                );
            }

            DB::commit();

            return HttpStatus::success('Item removed successfully', [
                'invoice_id' => $invoice->invoice_id,
                'deleted_item_id' => $invoiceItemId,
            ]);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Remove Item Error', ['message' => $e->getMessage()]);
            return HttpStatus::serverError('Something went wrong');
        }
    }

    public function updateSalesInvoice(Request $request, $businessId, $invoiceId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            return DB::transaction(function () use ($request, $invoiceId, $businessId, $business) {

                $invoice = SalesInvoice::where('invoice_id', $invoiceId)
                    ->where('business_id', $businessId)
                    ->first();

                if (!$invoice) {
                    return HttpStatus::notFound('Invoice not found');
                }

                $customer = Customer::where('customer_id', $request->customer_id)
                    ->where('business_id', $businessId)
                    ->first();

                if (!$customer) {
                    return HttpStatus::notFound('Customer not found');
                }

                $program = Program::where('program_id', $request->program_id)->first();
                if (!$program) {
                    return HttpStatus::notFound('Program not found');
                }

                $preference = InvoicePreference::where('business_id', $businessId)->first();
                if (!$preference) {
                    return HttpStatus::notFound('Invoice preference not found');
                }

                /** ---------- SIGNATORY SIGN ---------- */
                if ($request->hasFile('signatory_sign')) {
                    $signatorySignPath = $request->file('signatory_sign')
                        ->store("signatory_sign/{$preference->invoice_preference_id}", 'public');

                    $preference->update([
                        'signatory_sign' => $signatorySignPath
                    ]);
                } elseif ($request->filled('signatory_sign')) {
                    $signPath = $request->signatory_sign;

                    if (str_contains($signPath, asset('storage'))) {
                        $signPath = str_replace(asset('storage') . '/', '', $signPath);
                    }

                    $preference->update([
                        'signatory_sign' => $signPath
                    ]);
                }

                $address = CustomerAddress::where('customer_id', $customer->customer_id)->first();

                /** ---------- USE REQUEST VALUES DIRECTLY ---------- */
                $subtotal      = $request->subtotal ?? 0;
                $taxAmount     = $request->tax_amount ?? 0;
                $totalDiscount = $request->total_discount ?? 0;
                $totalAmount   = $request->total_amount ?? 0;

                /** ---------- ZERO VALUE VALIDATION ---------- */
                if ($subtotal <= 0) {
                    return HttpStatus::badRequest('Subtotal cannot be zero.');
                }

                if ($taxAmount <= 0) {
                    return HttpStatus::badRequest('Tax amount cannot be zero.');
                }

                if ($totalAmount <= 0) {
                    return HttpStatus::badRequest('Total amount cannot be zero.');
                }

                $programReferenceNo = $program->program_code . '-' . $request->invoice_number;

                /** ---------- UPDATE INVOICE ---------- */
                $invoice->update([
                    'customer_id'          => $customer->customer_id,
                    'program_id'           => $program->program_id,
                    'invoice_number'       => $request->invoice_number,
                    'program_reference_no' => $programReferenceNo,
                    'invoice_date'         => $request->invoice_date,
                    'due_date'             => $request->due_date,
                    'credit_period_days'   => $request->credit_period_days,
                    'place_of_supply'      => $preference->place_of_supply,
                    'seller_info' => [
                        'business_id' => $business->business_id,
                        'gstin' => $business->gstin,
                        'business_name' => $business->business_name,
                        'b2b_id' => $business->b2b_id,
                        'easebuuzz_id' => $business->easebuuzz_id,
                        'address' => $business->primary_address,
                        'contact' => [
                            'email' => $business->primary_email,
                            'phone' => $business->bank_linked_mobile,
                        ],
                    ],
                    'buyer_info' => [
                        'customer_name' => $customer->customer_name,
                        'gstin' => $customer->gstin,
                        'email' => $customer->email,
                        'phone' => $customer->phone,
                        'b2b_id' => $customer->bharat_connect_b2b_id,
                        'easebuuzz_id' => $customer->easebuuzz_id,
                        'address' => $address->toArray(),
                    ],

                    'bank_details'            => $preference->bank_details,
                    'authorised_sign_details' => $preference->signatory_name,

                    'invoice_meta_data' => [
                        'invoice_notes'    => $preference->invoice_notes,
                        'terms_conditions' => $preference->terms_conditions,
                        'signatory_sign'   => $preference->signatory_sign
                            ? asset('storage/' . $preference->signatory_sign)
                            : null,
                    ],

                    'subtotal'       => round($subtotal, 2),
                    'tax_amount'     => round($taxAmount, 2),
                    'total_discount' => round($totalDiscount, 2),
                    'total_amount'   => round($totalAmount, 2),

                    'allow_manual_payment'  => true,
                    'allow_partial_payment' => true,
                    'last_action_at'        => now(),
                ]);

                /** ---------- LIFECYCLE ---------- */
                $lifecycle = SalesInvoiceLifecycle::create([
                    'invoice_id'   => $invoice->invoice_id,
                    'status_tag'   => 'DRAFT_UPDATED',
                    'action_by'    => 'SELLER',
                    'action_by_id' => $business->business_id,
                    'remarks'      => 'Draft invoice updated',
                    'metadata' => [
                        'updated_via'    => 'WEB',
                        'step'           => 2,
                        'invoice_number' => $request->invoice_number,
                    ],
                ]);

                return HttpStatus::success('Invoice updated successfully', [
                    'invoice_id'         => $invoice->invoice_id,
                    'signatory_sign_url' => $preference->signatory_sign
                        ? asset('storage/' . $preference->signatory_sign)
                        : null,
                    'subtotal'       => round($subtotal, 2),
                    'tax_amount'     => round($taxAmount, 2),
                    'total_discount' => round($totalDiscount, 2),
                    'total_amount'   => round($totalAmount, 2),
                    'lifecycle'      => $lifecycle,
                ]);
            });
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * Publish Invoice (Frontend ensures totals are correct)
     */
    public function draftPublish(Request $request, $businessId, $invoiceId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $invoice = SalesInvoice::with('items')
                ->where('invoice_id', $invoiceId)
                ->where('business_id', $businessId)
                ->first();

            if (!$invoice) {
                return HttpStatus::notFound('Invoice not found');
            }

            if (!in_array($invoice->current_status, ['DRAFT', 'RETURNED'])) {
                return HttpStatus::badRequest('Only DRAFT or RETURNED invoices can be published');
            }

            return DB::transaction(function () use ($request, $business, $invoice) {

                /** -------- CUSTOMER -------- */
                $customer = Customer::where('customer_id', $request->customer_id)
                    ->where('business_id', $business->business_id)
                    ->first();

                if (!$customer) {
                    return HttpStatus::badRequest('Invalid customer');
                }

                /** -------- PROGRAM -------- */
                $program = Program::where('program_id', $request->program_id)->first();
                if (!$program) {
                    return HttpStatus::badRequest('Invalid program');
                }

                /** -------- PREFERENCE -------- */
                $preference = InvoicePreference::where('business_id', $business->business_id)->first();
                if (!$preference) {
                    return HttpStatus::badRequest('Invoice preference not found');
                }

                /** -------- SIGNATORY SIGN (FILE OR STRING) -------- */
                if ($request->hasFile('signatory_sign')) {

                    $path = $request->file('signatory_sign')
                        ->store("signatory_sign/{$preference->invoice_preference_id}", 'public');

                    $preference->update([
                        'signatory_sign' => $path
                    ]);
                } elseif ($request->filled('signatory_sign')) {

                    $signPath = $request->signatory_sign;

                    if (str_contains($signPath, asset('storage'))) {
                        $signPath = str_replace(asset('storage') . '/', '', $signPath);
                    }

                    $preference->update([
                        'signatory_sign' => $signPath
                    ]);
                }

                /** -------- ADDRESS -------- */
                $address = CustomerAddress::where('customer_id', $customer->customer_id)->first();
                if (!$address) {
                    return HttpStatus::badRequest('Customer does not have any address');
                }

                /** -------- VALIDATION -------- */
                $validator = Validator::make(
                    $request->all(),
                    [
                        'invoice_number' => $invoice->invoice_number ? 'sometimes' : 'required',
                        'invoice_date'   => $invoice->invoice_date ? 'sometimes|date' : 'required|date',
                        'due_date'       => $invoice->due_date ? 'sometimes|date|after_or_equal:invoice_date' : 'required|date|after_or_equal:invoice_date',
                        'subtotal'       => $invoice->subtotal ? 'sometimes|numeric|min:0.01' : 'required|numeric|min:0.01',
                        'tax_amount'     => $invoice->tax_amount ? 'sometimes|numeric|min:0.01' : 'required|numeric|min:0.01',
                        'total_amount'   => $invoice->total_amount ? 'sometimes|numeric|min:0.01' : 'required|numeric|min:0.01',
                    ],
                    [
                        'invoice_number.required' => 'Invoice number is required.',
                        'invoice_date.required'   => 'Invoice date is required.',
                        'invoice_date.date'       => 'Invoice date must be valid.',
                        'due_date.required'       => 'Due date is required.',
                        'due_date.after_or_equal' => 'Due date cannot be earlier than invoice date.',
                        'subtotal.required'       => 'Subtotal is required.',
                        'subtotal.min'            => 'Subtotal must be greater than 0.',
                        'tax_amount.required'     => 'Tax amount is required.',
                        'tax_amount.min'          => 'Tax amount must be greater than 0.',
                        'total_amount.required'   => 'Total amount is required.',
                        'total_amount.min'        => 'Total amount must be greater than 0.',
                    ]
                );

                if ($validator->fails()) {
                    return HttpStatus::unprocessableEntity('Validation errors', $validator->errors()->toArray());
                }

                if ($invoice->items->isEmpty()) {
                    return HttpStatus::unprocessableEntity('Validation errors', [
                        'items' => ['Cannot publish invoice with no items.']
                    ]);
                }

                /** -------- INVOICE TYPE -------- */
                $invoiceType = $program->program_code === 'MARKETPLACE_001'
                    ? 'STANDARD'
                    : 'PROGRAM';

                $invoiceNumber = $request->invoice_number ?? $invoice->invoice_number;
                $programReferenceNo = $program->program_code . '-' . $invoiceNumber;

                /** -------- UPDATE INVOICE -------- */
                $invoice->update([
                    'customer_id'          => $customer->customer_id,
                    'program_id'           => $program->program_id,
                    'program_reference_no' => $programReferenceNo,
                    'invoice_number'       => $invoiceNumber,
                    'invoice_date'         => $request->invoice_date ?? $invoice->invoice_date,
                    'due_date'             => $request->due_date ?? $invoice->due_date,
                    'credit_period_days'   => $request->credit_period_days ?? $invoice->credit_period_days,
                    'place_of_supply'      => $preference->place_of_supply,

                    'seller_info' => [
                        'business_id' => $business->business_id,
                        'gstin' => $business->gstin,
                        'business_name' => $business->business_name,
                        'b2b_id' => $business->b2b_id,
                        'easebuuzz_id' => $business->easebuuzz_id,
                        'address' => $business->primary_address,
                        'contact' => [
                            'email' => $business->primary_email,
                            'phone' => $business->bank_linked_mobile,
                        ],
                    ],
                    'buyer_info' => [
                        'customer_name' => $customer->customer_name,
                        'gstin' => $customer->gstin,
                        'email' => $customer->email,
                        'phone' => $customer->phone,
                        'b2b_id' => $customer->bharat_connect_b2b_id,
                        'easebuuzz_id' => $customer->easebuuzz_id,
                        'address' => $address->toArray(),
                    ],

                    'invoice_type'            => $invoiceType,
                    'current_status'          => 'PUBLISHED',
                    // 'invoice_locked'          => true,
                    'authorised_sign_details' => $preference->signatory_name,
                    'bank_details'            => $preference->bank_details,

                    'invoice_meta_data' => [
                        'invoice_notes'    => $preference->invoice_notes,
                        'terms_conditions' => $preference->terms_conditions,
                        'signatory_sign'   => $preference->signatory_sign
                            ? asset('storage/' . $preference->signatory_sign)
                            : null,
                    ],

                    'subtotal'       => round($request->subtotal ?? $invoice->subtotal, 2),
                    'tax_amount'     => round($request->tax_amount ?? $invoice->tax_amount, 2),
                    'total_discount' => round($request->total_discount ?? $invoice->total_discount, 2),
                    'total_amount'   => round($request->total_amount ?? $invoice->total_amount, 2),

                    'allow_manual_payment'  => true,
                    'allow_partial_payment' => true,
                    'last_action_at'        => now(),
                ]);

                $lifecycle = SalesInvoiceLifecycle::create([
                    'invoice_id'   => $invoice->invoice_id,
                    'status_tag'   => 'PUBLISHED',
                    'action_by'    => 'SELLER',
                    'action_by_id' => $business->business_id,
                    'remarks'      => 'Invoice published successfully',
                    'metadata' => [
                        'invoice_number' => $invoiceNumber,
                        'program_code'   => $program->program_code,
                        'total_items'    => $invoice->items->count(),
                        'total_amount'   => $invoice->total_amount,
                    ],
                ]);

                return HttpStatus::success('Invoice published successfully', [
                    'invoice_id'   => $invoice->invoice_id,
                    'signatory_sign_url' => $preference->signatory_sign
                        ? asset('storage/' . $preference->signatory_sign)
                        : null,
                    'invoice_type' => $invoiceType,
                    'total_amount' => $invoice->total_amount,
                    'lifecycle' => $lifecycle,
                ]);
            });
        } catch (\Throwable $e) {
            return HttpStatus::serverError(
                app()->environment('production')
                    ? 'Something went wrong'
                    : $e->getMessage()
            );
        }
    }

    public function revertToDraft(Request $request, $businessId, $invoiceId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $invoice = SalesInvoice::with('program', 'items')
            ->where('invoice_id', $invoiceId)
            ->where('business_id', $businessId)
            ->first();

        if (!$invoice) {
            return HttpStatus::notFound('Invoice not found');
        }

        if ($invoice->current_status !== 'PUBLISHED') {
            return HttpStatus::badRequest('Only PUBLISHED invoices can be reverted to draft');
        }

        try {
            $invoice->update([
                'invoice_type'   => 'DRAFT',
                'current_status' => 'DRAFT',
                // 'invoice_locked' => false,
                'last_action_at' => now(),
            ]);

            $lifecycle = SalesInvoiceLifecycle::create([
                'invoice_id'   => $invoice->invoice_id,
                'status_tag'   => 'DRAFT',
                'action_by'    => 'SELLER',
                'action_by_id' => $business->business_id,
                'remarks'      => 'Invoice reverted to draft',
                'metadata'     => [
                    'updated_via'    => 'WEB',
                    'invoice_number' => $invoice->invoice_number,
                    'total_items'    => $invoice->items->count(),
                    'final_amount'   => $invoice->final_amount,
                ],
            ]);

            return HttpStatus::success('Invoice reverted to draft', [
                'invoice' => $invoice,
                'lifecycle' => $lifecycle
            ]);
        } catch (\Throwable $e) {
            Log::error('Revert to Draft Error', ['message' => $e->getMessage()]);
            return HttpStatus::serverError('Something went wrong');
        }
    }

    // Cancel (Delete) Draft Invoice
    public function cancelDraft(Request $request, $businessId, $invoiceId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $invoice = SalesInvoice::where('invoice_id', $invoiceId)
            ->where('business_id', $businessId)
            ->first();

        if (!$invoice) return HttpStatus::notFound('Invoice not found');

        if ($invoice->invoice_locked === true) {
            return HttpStatus::badRequest('Published invoice cannot be edited');
        }

        try {
            InvoiceItem::where('invoice_id', $invoice->invoice_id)->delete();

            // Delete the invoice
            $invoice->delete();

            return HttpStatus::success('Draft invoice Deleted successfully');
        } catch (Exception $e) {
            Log::error('Cancel Draft Error', ['message' => $e->getMessage()]);
            return HttpStatus::serverError('Something went wrong');
        }
    }

    // Search Inventory
    public function searchInventory(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Trim search term
            $searchTerm = trim($request->input('search'));

            if (empty($searchTerm)) {
                return HttpStatus::badRequest('Provide search keyword');
            }

            // Global search with limit 20
            $inventoryItems = Inventory::where('business_id', $business->business_id)
                ->where(function ($q) use ($searchTerm) {
                    $q->where('item_name', 'like', "%{$searchTerm}%")
                        ->orWhere('sku_item', 'like', "%{$searchTerm}%");
                })
                ->limit(20)
                ->get();

            return HttpStatus::success('Inventory search results', [
                'items' => $inventoryItems
            ]);
        } catch (Exception $e) {
            Log::error('Inventory Search Error', ['message' => $e->getMessage()]);
            return HttpStatus::serverError($e->getMessage());
        }
    }

    public function getInvoiceLifecycle(Request $request, $businessId, $invoiceId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $invoice = SalesInvoice::where('invoice_id', $invoiceId)
                ->where('business_id', $businessId)
                ->first();

            if (!$invoice) {
                return HttpStatus::notFound('Invoice not found');
            }

            $lifecycle = SalesInvoiceLifecycle::where('invoice_id', $invoiceId)
                ->orderBy('created_at', 'asc')
                ->get();

            if ($lifecycle->isEmpty()) {
                return HttpStatus::notFound('No lifecycle found for this invoice');
            }

            return HttpStatus::success('Invoice lifecycle fetched successfully', [
                'lifecycle'  => $lifecycle
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}
