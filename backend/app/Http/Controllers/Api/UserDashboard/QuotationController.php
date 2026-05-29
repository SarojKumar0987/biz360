<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\BusinessProfile;
use Illuminate\Support\Facades\Validator;
use App\Helpers\Response\HttpStatus;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\QuotationLifecycle;
use App\Models\Inventory;
use App\Models\PaymentTerm;
use Nette\Utils\Json;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class QuotationController extends Controller
{
    public function createQuotation(Request $request)
    {


        $validator = Validator::make($request->all(), [
            'quotation_id' => 'nullable|exists:quotations,quotation_id',
            'business_id' => 'required|exists:business_profiles,business_id',
            'quotation_number' => 'required|string|max:50',
            'quotation_date' => 'required|date',
            'quotation_validity' => 'required|date|after_or_equal:quotation_date',
            'buyer_business_id' => 'nullable|exists:business_profiles,business_id',
            'customer_data.customer_id' => 'nullable|exists:customers,customer_id',
            'customer_data.customer_name' => 'required|string|max:255',
            'customer_data.gstin' => 'nullable|string|size:15',
            'customer_data.email' => 'nullable|email',
            'customer_data.phone' => 'nullable|string|max:15',

            'address.address_id' => 'nullable|exists:customer_addresses,address_id',
            'address.address_line_1' => 'required|string',
            'address.address_line_2' => 'required|string',
            'address.city' => 'required|string',
            'address.state' => 'required|string',
            'address.pincode' => 'required|string',
            'address.country' => 'required|string',
        ]);


        if ($validator->fails()) {
            return HttpStatus::badRequest($validator->errors()->first());
        }
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthenticated'
            ], 401);
        }

        try {
            return DB::transaction(function () use ($request, $user) {

                $cust = $request->customer_data;
                $addr = $request->address;

                $gstin = strtoupper(trim($cust['gstin'] ?? ''));

                if (!empty($cust['customer_id'])) {

                    $customer = Customer::where('customer_id', $cust['customer_id'])
                        ->where('business_id', $request->business_id)
                        ->firstOrFail();

                    $customer->update([
                        'customer_name' => $cust['customer_name'],
                        'gstin' => $gstin,
                        'email' => $cust['email'] ?? null,
                        'phone' => $cust['phone'] ?? null,
                    ]);
                } else {

                    $customer = Customer::where('business_id', $request->business_id)
                        ->where('gstin', $gstin)
                        ->first();

                    if ($customer) {
                        $customer->update([
                            'customer_name' => $cust['customer_name'],
                            'email' => $cust['email'] ?? null,
                            'phone' => $cust['phone'] ?? null,
                        ]);
                    } else {
                        $customer = Customer::create([
                            'business_id' => $request->business_id,
                            'customer_name' => $cust['customer_name'],
                            'gstin' => $gstin,
                            'email' => $cust['email'] ?? null,
                            'phone' => $cust['phone'] ?? null,
                        ]);
                    }
                }

                if (!empty($addr['address_id'])) {

                    $address = CustomerAddress::where('address_id', $addr['address_id'])
                        ->where('customer_id', $customer->customer_id)
                        ->first();

                    if ($address) {
                        $address->update([
                            'address_line_1' => $addr['address_line_1'],
                            'address_line_2' => $addr['address_line_2'],
                            'address_line_3' => $addr['address_line_3'] ?? null,
                            'city' => $addr['city'],
                            'state' => $addr['state'],
                            'pincode' => $addr['pincode'],
                            'country' => $addr['country'],
                        ]);
                    } else {
                        $address = CustomerAddress::create([
                            'customer_id' => $customer->customer_id,
                            'address_line_1' => $addr['address_line_1'],
                            'address_line_2' => $addr['address_line_2'],
                            'address_line_3' => $addr['address_line_3'] ?? null,
                            'city' => $addr['city'],
                            'state' => $addr['state'],
                            'pincode' => $addr['pincode'],
                            'country' => $addr['country'],
                        ]);
                    }
                } else {

                    $address = CustomerAddress::create([
                        'customer_id' => $customer->customer_id,
                        'address_line_1' => $addr['address_line_1'],
                        'address_line_2' => $addr['address_line_2'],
                        'address_line_3' => $addr['address_line_3'] ?? null,
                        'city' => $addr['city'],
                        'state' => $addr['state'],
                        'pincode' => $addr['pincode'],
                        'country' => $addr['country'],
                    ]);
                }

                $bussiness = BusinessProfile::where('business_id', $request->business_id)->where('user_id', $user->user_id)->first();

                if (!$bussiness) {
                    return response()->json([
                        'status' => false,
                        'message' => 'Business not found for the user'
                    ], 404);
                }
                $seler = [
                    'business_id' => $request->business_id,
                    'gstin' => $bussiness->gstin,
                    'email' => $bussiness->email,
                    'phone' => $bussiness->mobile,

                ];
                $bussiness_custom = BusinessProfile::where('gstin', $customer->gstin)->first();

                if (!empty($request->quotation_id)) {

                    $quotation = Quotation::where('quotation_id', $request->quotation_id)
                        ->where('business_id', $request->business_id)
                        ->firstOrFail();

                    $quotation->update([
                        'quotation_number' => $request->quotation_number,
                        'customer_id' => $customer->customer_id,
                        'quotation_date' => $request->quotation_date,
                        'valid_until' => $request->quotation_validity,
                        'place_of_supply' => $addr['state'],
                        'seller_info' =>  $seler,
                        'buyer_info' => [
                            'business_id' => $customer->business_id,
                            'customer_name' => $customer->customer_name,
                            'gstin' => $customer->gstin,
                            'email' => $customer->email,
                            'phone' => $customer->phone,
                            'address' => $address,
                        ],
                        'buyer_business_id' => $request->buyer_business_id,
                    ]);

                    QuotationLifecycle::create([
                        'quotation_id' => $quotation->quotation_id,
                        'status_tag' => 'UPDATED',
                        'action_by' => 'SELLER',
                        'action_by_id' => $request->business_id,
                        'remarks' => 'Quotation updated',
                        'created_at' => now(),
                    ]);

                    return HttpStatus::success('Quotation updated successfully', [
                        'quotation_id' => $quotation->quotation_id,
                        'quotation_number' => $quotation->quotation_number,
                        'customer_id' => $customer->customer_id,
                        'address_id' => $address->address_id,
                        'current_status' => $quotation->current_status
                    ]);
                } else {

                    $quotation = Quotation::create([
                        'quotation_number' => $request->quotation_number,
                        'business_id' => $request->business_id,
                        'customer_id' => $customer->customer_id,
                        'quotation_date' => $request->quotation_date,
                        'valid_until' => $request->quotation_validity,
                        'place_of_supply' => $addr['state'],
                        'seller_info' =>  $seler,
                        'buyer_business_id' => $bussiness_custom->business_id ?? null,
                        'buyer_info' => [
                            'business_id' => $request->buyer_business_id,
                            'customer_name' => $customer->customer_name,
                            'gstin' => $customer->gstin,
                            'email' => $customer->email,
                            'phone' => $customer->phone,
                            'address' => $address,
                        ],
                        'subtotal' => 0,
                        'tax_amount' => 0,
                        'total_amount' => 0,
                        'current_status' => 'DRAFT',
                        'quotation_source' => 'PLATFORM',
                        'internal_note' => '',
                    ]);

                    QuotationLifecycle::create([
                        'quotation_id' => $quotation->quotation_id,
                        'status_tag' => 'DRAFT',
                        'action_by' => 'SELLER',
                        'action_by_id' => $request->business_id,
                        'remarks' => 'Quotation draft created',
                        'created_at' => now(),
                    ]);

                    return HttpStatus::success('Quotation created successfully', [
                        'quotation_id' => $quotation->quotation_id,
                        'quotation_number' => $quotation->quotation_number,
                        'customer_id' => $customer->customer_id,
                        'address_id' => $address->address_id,
                        'current_status' => 'DRAFT'
                    ]);
                }
            });
        } catch (\Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    //Route: GET /api/user/bid/{buyer_business_id?}

    public function index(Request $request, $buyer_business_id = null)
    {
        // Fallback to authenticated user's business ID if the route parameter is null
        // Adjust this depending on your exact auth setup
        $buyerId = $buyer_business_id ?? $request->user()?->business_id ?? null;

        if (!$buyerId) {
            return response()->json([
                'success' => false,
                'message' => 'Buyer Business ID is required.'
            ], 400);
        }

        // Initialize Query
        $query = Quotation::query()
            ->with(['items', 'paymentTerm']) // Eager load relationships to prevent N+1
            ->where('buyer_business_id', $buyerId);

        // 1. Global Search
        $query->when($request->filled('search'), function ($q) use ($request) {
            $search = $request->input('search');
            $q->where(function ($subQuery) use ($search) {
                $subQuery->where('quotation_number', 'like', "%{$search}%")
                    ->orWhere('current_status', 'like', "%{$search}%")
                    // Searching inside JSON columns (MySQL/PostgreSQL)
                    ->orWhere('seller_info->name', 'like', "%{$search}%")
                    ->orWhere('buyer_info->name', 'like', "%{$search}%");
            });
        });

        // 2. Relevant Filters
        // Filter by Status (allows single string or array of statuses)
        $query->when($request->filled('status'), function ($q) use ($request) {
            $status = $request->input('status');
            is_array($status)
                ? $q->whereIn('current_status', $status)
                : $q->where('current_status', $status);
        });

        // Filter by Seller Business ID (if the buyer is looking for bids from a specific seller)
        $query->when($request->filled('business_id'), function ($q) use ($request) {
            $q->where('business_id', $request->input('business_id'));
        });

        // Filter by Date Range (Quotation Date)
        $query->when($request->filled('date_from'), function ($q) use ($request) {
            $q->whereDate('quotation_date', '>=', $request->input('date_from'));
        });

        $query->when($request->filled('date_to'), function ($q) use ($request) {
            $q->whereDate('quotation_date', '<=', $request->input('date_to'));
        });

        // Filter by Total Amount Range
        $query->when($request->filled('min_amount'), function ($q) use ($request) {
            $q->where('total_amount', '>=', $request->input('min_amount'));
        });

        $query->when($request->filled('max_amount'), function ($q) use ($request) {
            $q->where('total_amount', '<=', $request->input('max_amount'));
        });

        // Filter by Locked Status
        $query->when($request->has('is_locked'), function ($q) use ($request) {
            $q->where('quotation_locked', filter_var($request->input('is_locked'), FILTER_VALIDATE_BOOLEAN));
        });

        // 3. Sorting
        $sortBy = $request->input('sort_by', 'created_at'); // Default sort column
        $sortDir = $request->input('sort_dir', 'desc');     // Default sort direction

        // Allowed sort columns to prevent SQL injection
        $allowedSorts = ['created_at', 'quotation_date', 'valid_until', 'total_amount', 'quotation_number', 'current_status'];
        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'asc' ? 'asc' : 'desc');
        }

        $perPage = (int) $request->input('per_page', 10);
        $bids = $query->paginate($perPage);

        // 2. Return the custom structure
        return response()->json([
            'success' => true,
            'message' => 'Bids retrieved successfully.',
            'data'    => $bids->items(), // Just the bid records
            'pagination' => [
                'current_page' => $bids->currentPage(),
                'last_page'    => $bids->lastPage(),
                'per_page'     => $bids->perPage(),
                'total'        => $bids->total(),
            ]
        ]);
    }




    public function addQuotationItem(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return HttpStatus::unauthorized('Unauthorized');
        }

        $business = BusinessProfile::where('user_id', $user->user_id)->first();

        if (!$business) {
            return HttpStatus::forbidden('Business not found');
        }

        $validator = Validator::make($request->all(), [
            'quotation_id' => 'required|exists:quotations,quotation_id',
            'business_id' => 'required|exists:business_profiles,business_id',

            'quotation_item_id' => 'nullable|exists:quotation_items,quotation_item_id',
            'inventory_id' => 'nullable|exists:inventories,inventory_id',

            'item_name' => 'required|string',
            'sku_item' => 'nullable|string',
            'hsn_code' => 'nullable|string',
            'unit_of_measure' => 'required|string',
            'unit_price' => 'required|numeric',
            'quantity' => 'required|numeric',

            'discount_type' => 'nullable|in:AMOUNT,PERCENTAGE',
            'discount_amount' => 'nullable|numeric',

            'tax_type' => 'required|in:IGST,CGST_SGST',
            'select_gst_rate' => 'required|numeric',

            'igst_rate' => 'nullable|numeric',
            'cgst_rate' => 'nullable|numeric',
            'sgst_rate' => 'nullable|numeric',

            'igst_amount' => 'nullable|numeric',
            'cgst_amount' => 'nullable|numeric',
            'sgst_amount' => 'nullable|numeric',

            'total_amount' => 'required|numeric',
        ]);

        if ($validator->fails()) {
            return HttpStatus::badRequest($validator->errors()->first());
        }

        try {
            return DB::transaction(function () use ($request, $business, $user) {

                $quotation = Quotation::where('quotation_id', $request->quotation_id)
                    ->lockForUpdate()
                    ->first();

                if (!$quotation) {
                    return HttpStatus::notFound('Quotation not found');
                }

                if ($quotation->quotation_locked) {
                    return HttpStatus::badRequest('Quotation is locked');
                }

                if (!empty($request->inventory_id)) {

                    $inventory = Inventory::where('inventory_id', $request->inventory_id)->first();

                    if (!$inventory) {
                        return HttpStatus::notFound('Inventory not found');
                    }

                    $inventoryId = $inventory->inventory_id;
                } else {

                    $inventory = Inventory::create([
                        'business_id' => $request->business_id,
                        'item_name' => $request->item_name,
                        'hsn_code' => $request->hsn_code,
                        'unit_price' => $request->unit_price,
                        'igst_rate' => $request->igst_rate,
                        'cgst_rate' => $request->cgst_rate,
                        'sgst_rate' => $request->sgst_rate,
                        'unit_of_measure' => $request->unit_of_measure,
                        'created_by' => $user->user_id,
                        'updated_by' => $user->user_id,
                    ]);

                    $inventoryId = $inventory->inventory_id;
                }

                $baseAmount = $request->unit_price * $request->quantity;

                if ($request->discount_type === 'PERCENTAGE') {
                    $discount = ($baseAmount * $request->discount_amount) / 100;
                } else {
                    $discount = $request->discount_amount ?? 0;
                }

                $taxableValue = $baseAmount - $discount;

                if (!empty($request->quotation_item_id)) {

                    QuotationItem::where('quotation_item_id', $request->quotation_item_id)
                        ->update([
                            'inventory_id' => $inventoryId,
                            'quantity' => $request->quantity,
                            'unit_price' => $request->unit_price,
                            'discount_type' => strtoupper($request->discount_type ?? ''),
                            'discount_amount' => $request->discount_amount,
                            'tax_type' => $request->tax_type,
                            'igst_amount' => $request->igst_amount,
                            'cgst_amount' => $request->cgst_amount,
                            'sgst_amount' => $request->sgst_amount,
                            'total_amount' => $request->total_amount,
                        ]);
                } else {

                    QuotationItem::create([
                        'quotation_id' => $request->quotation_id,
                        'inventory_id' => $inventoryId,
                        'quantity' => $request->quantity,
                        'unit_price' => $request->unit_price,
                        'discount_type' => strtoupper($request->discount_type ?? ''),
                        'discount_amount' => $request->discount_amount,
                        'tax_type' => $request->tax_type,
                        'igst_amount' => $request->igst_amount,
                        'cgst_amount' => $request->cgst_amount,
                        'sgst_amount' => $request->sgst_amount,
                        'total_amount' => $request->total_amount,
                        'created_at' => now(),
                    ]);
                }

                $items = QuotationItem::with('inventory')
                    ->where('quotation_id', $request->quotation_id)
                    ->get()
                    ->map(function ($qi) {
                        $base = $qi->unit_price * $qi->quantity;

                        if ($qi->discount_type === 'PERCENTAGE') {
                            $discount = ($base * $qi->discount_amount) / 100;
                        } else {
                            $discount = $qi->discount_amount ?? 0;
                        }

                        return [
                            'quotation_item_id' => $qi->quotation_item_id,
                            'inventory_id' => $qi->inventory_id,
                            'item_name' => $qi->inventory->item_name ?? null,
                            'hsn_code' => $qi->inventory->hsn_code ?? null,
                            'unit_of_measure' => $qi->inventory->unit_of_measure ?? null,
                            'unit_price' => $qi->unit_price,
                            'quantity' => $qi->quantity,
                            'discount_type' => $qi->discount_type,
                            'discount_amount' => $qi->discount_amount,
                            'tax_type' => $qi->tax_type,
                            'taxable_value' => $base - $discount,
                            'igst_amount' => $qi->igst_amount,
                            'cgst_amount' => $qi->cgst_amount,
                            'sgst_amount' => $qi->sgst_amount,
                            'total_amount' => $qi->total_amount,
                            'created_at' => $qi->created_at,
                        ];
                    });

                return response()->json([
                    'status' => 'success',
                    'message' => 'Items created successfully',
                    'quotation_id' => $request->quotation_id,
                    'business_id' => $request->business_id,
                    'items' => $items
                ]);
            });
        } catch (\Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
    public function getDraftQuotations(Request $request)
    {
        $request->validate([
            'business_id' => 'required|exists:business_profiles,business_id',
        ]);

        $business = BusinessProfile::where('business_id', $request->business_id)->first();

        if (!$business) {
            return HttpStatus::forbidden('Business not found');
        }

        try {
            $query = Quotation::where('business_id', $request->business_id);

            if ($request->filled('customer_name')) {
                $query->whereHas('customer', function ($q) use ($request) {
                    $q->where('name', 'like', '%' . $request->customer_name . '%');
                });
            }
            if ($request->filled('quotation_number')) {
                $query->where('quotation_number', 'like', '%' . $request->quotation_number . '%');
            }

            if ($request->filled('quotation_date')) {
                $query->whereDate('quotation_date', $request->quotation_date);
            }
            if ($request->filled('valid_until')) {
                $query->whereDate('valid_until', $request->valid_until);
            }
            if ($request->filled('quotation_source')) {
                $query->where('quotation_source', $request->quotation_source);
            }

            if ($request->filled('current_status')) {
                $query->where('current_status', $request->current_status);
            }
            $query->select(
                'quotation_id',
                'quotation_number',
                'customer_id',
                'place_of_supply',
                'seller_info',
                'buyer_info',
                'subtotal',
                'tax_amount',
                'current_status',
                'quotation_source',
                'internal_note',
                'quotation_locked',
                'quotation_date',
                'valid_until',
                'total_amount',
                'created_at'
            );

            $perPage = $request->get('per_page', 10);

            $quotations = $query->orderBy('created_at', 'desc')->paginate($perPage);

            return HttpStatus::success('Draft quotations retrieved successfully', [
                'items' => $quotations->items(),
                'pagination' => [
                    'current_page' => $quotations->currentPage(),
                    'last_page' => $quotations->lastPage(),
                    'per_page' => $quotations->perPage(),
                    'total' => $quotations->total(),
                ]
            ]);
        } catch (\Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
    public function getQuotationById(Request $request, $quotationId)
    {
        $request->validate([
            'business_id' => 'required|exists:business_profiles,business_id',
        ]);

        try {

            $quotation = Quotation::with(['customer'])
                ->where('quotation_id', $quotationId)
                ->first();

            if (!$quotation) {
                return response()->json([
                    'status' => false,
                    'message' => 'Quotation not found'
                ], 404);
            }

            /*
        |--------------------------------------------------------------------------
        | ITEMS
        |--------------------------------------------------------------------------
        */
            $items = QuotationItem::with('inventory')
                ->where('quotation_id', $quotationId)
                ->get()
                ->map(function ($qi) {

                    $base = $qi->unit_price * $qi->quantity;

                    $discount = 0;
                    if ($qi->discount_type === 'PERCENTAGE') {
                        $discount = ($base * $qi->discount_amount) / 100;
                    } else {
                        $discount = $qi->discount_amount ?? 0;
                    }

                    return [
                        'quotation_item_id' => $qi->quotation_item_id,
                        'inventory_id'      => $qi->inventory_id,

                        // 🔥 FULL INVENTORY OBJECT
                        'inventory' => $qi->inventory ? [
                            'inventory_id'    => $qi->inventory->inventory_id,
                            'item_name'       => $qi->inventory->item_name,
                            'sku_item'       => $qi->inventory->sku_item,
                            'hsn_code'        => $qi->inventory->hsn_code,
                            'unit_price'      => $qi->inventory->unit_price ?? null,
                            'unit_of_measure' => $qi->inventory->unit_of_measure,
                            'selling_price'   => $qi->inventory->selling_price ?? null,
                            'purchase_price'  => $qi->inventory->purchase_price ?? null,
                            'tax_rate'        => $qi->inventory->tax_rate ?? null,
                            'igst_rate'       => $qi->inventory->igst_rate ?? null,
                            'cgst_rate'       => $qi->inventory->cgst_rate ?? null,
                            'sgst_rate'       => $qi->inventory->sgst_rate ?? null,
                            'description'     => $qi->inventory->description ?? null,
                            'created_at'      => $qi->inventory->created_at,
                            'updated_at'      => $qi->inventory->updated_at,
                        ] : null,

                        // 👇 keep quick access fields also (optional but useful)
                        'item_name'       => $qi->inventory->item_name ?? null,
                        'hsn_code'        => $qi->inventory->hsn_code ?? null,
                        'unit_of_measure' => $qi->inventory->unit_of_measure ?? null,

                        'unit_price'      => $qi->unit_price,
                        'quantity'        => $qi->quantity,
                        'discount_type'   => $qi->discount_type,
                        'discount_amount' => $qi->discount_amount,
                        'tax_type'        => $qi->tax_type,
                        'taxable_value'   => $base - $discount,
                        'igst_amount'     => $qi->igst_amount,
                        'cgst_amount'     => $qi->cgst_amount,
                        'sgst_amount'     => $qi->sgst_amount,
                        'total_amount'    => $qi->total_amount,
                        'created_at'      => $qi->created_at,
                    ];
                });

            /*
        |--------------------------------------------------------------------------
        | PAYMENT TERMS
        |--------------------------------------------------------------------------
        */
            $paymentTerms = DB::table('payment_terms')
                ->where('reference_id', $quotationId)
                ->where('reference_type', 'QUOTATION')
                ->orderBy('term_sequence')
                ->get();

            /*
        |--------------------------------------------------------------------------
        | LIFECYCLES
        |--------------------------------------------------------------------------
        */
            $lifecycles = DB::table('quotation_lifecycles')
                ->where('quotation_id', $quotationId)
                ->orderBy('created_at', 'desc')
                ->get();

            /*
        |--------------------------------------------------------------------------
        | FINAL RESPONSE (LIKE INVOICE)
        |--------------------------------------------------------------------------
        */
            return response()->json([
                'status' => true,
                'message' => 'Quotation fetched successfully',
                'data' => [
                    'quotation' => [

                        // BASIC
                        'quotation_id'     => $quotation->quotation_id,
                        'business_id'      => $quotation->business_id,
                        'customer_id'      => $quotation->customer_id,
                        'quotation_number' => $quotation->quotation_number,

                        // DATES
                        'quotation_date'   => $quotation->quotation_date,
                        'valid_until'      => $quotation->valid_until,
                        'place_of_supply'  => $quotation->place_of_supply,

                        // PARTY INFO
                        'seller_info' => $quotation->seller_info,
                        'buyer_info'  => $quotation->buyer_info,

                        // META
                        'authorised_sign_details' => $quotation->authorised_sign_details,
                        'quotation_meta_data'     => $quotation->quotation_meta_data,
                        'bank_details'            => $quotation->bank_details,

                        // AMOUNTS
                        'subtotal'     => $quotation->subtotal,
                        'tax_amount'   => $quotation->tax_amount,
                        'total_amount' => $quotation->total_amount,

                        // STATUS
                        'current_status'   => $quotation->current_status,
                        'quotation_locked' => (bool) $quotation->quotation_locked,

                        // EXTRA
                        'converted_purchase_order_id' => $quotation->converted_purchase_order_id,
                        'last_action_at' => $quotation->last_action_at,
                        'cancelled_at'   => $quotation->cancelled_at,
                        'cancel_reason'  => $quotation->cancel_reason,
                        'quotation_source' => $quotation->quotation_source,
                        'internal_note'  => $quotation->internal_note,

                        'created_at' => $quotation->created_at,
                        'updated_at' => $quotation->updated_at,

                        // RELATIONS
                        'items' => $items,

                        'payment_terms' => $paymentTerms,

                        'lifecycles' => $lifecycles,

                        'customer' => $quotation->customer,
                    ]
                ]
            ]);
        } catch (\Exception $e) {

            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getQuotationItems(Request $request, $quotationId)
    {
        $request->validate([
            'business_id' => 'required|exists:business_profiles,business_id',
        ]);

        try {
            $items = QuotationItem::with('inventory')
                ->where('quotation_id', $quotationId)
                ->get()
                ->map(function ($qi) {

                    $base = $qi->unit_price * $qi->quantity;

                    if (strtoupper($qi->discount_type) === 'PERCENTAGE') {
                        $discount = ($base * $qi->discount_amount) / 100;
                    } else {
                        $discount = $qi->discount_amount ?? 0;
                    }

                    return [
                        'quotation_item_id' => $qi->quotation_item_id,
                        'quotation_id' => $qi->quotation_id,
                        'inventory_id' => $qi->inventory_id,
                        'quantity' => $qi->quantity,
                        'unit_price' => $qi->unit_price,
                        'igst_amount' => $qi->igst_amount,
                        'cgst_amount' => $qi->cgst_amount,
                        'sgst_amount' => $qi->sgst_amount,
                        'total_amount' => $qi->total_amount,
                        'discount_type' => $qi->discount_type,
                        'discount_amount' => $qi->discount_amount,
                        'tax_type' => $qi->tax_type,
                        'taxable_value' => $base - $discount,
                        'created_at' => $qi->created_at,
                        'updated_at' => $qi->updated_at,

                        // 🔥 FULL INVENTORY OBJECT
                        'inventory' => $qi->inventory
                    ];
                });

            return HttpStatus::success('Quotation items retrieved successfully', [
                'items' => $items
            ]);
        } catch (\Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }


    public function deleteQuotation(Request $request, $quotationId)
    {
        $request->validate([
            'business_id' => 'required|exists:business_profiles,business_id',
        ]);

        try {
            return DB::transaction(function () use ($request, $quotationId) {

                // ✅ Check if quotation exists
                $quotation = DB::table('quotations')
                    ->where('quotation_id', $quotationId)
                    ->where('business_id', $request->business_id)
                    ->first();

                if (!$quotation) {
                    return HttpStatus::notFound('Quotation not found or already deleted');
                }

                // ✅ Optional: only allow DRAFT delete
                if ($quotation->current_status !== 'DRAFT') {
                    return response()->json([
                        'status' => false,
                        'message' => 'Only draft quotation can be deleted'
                    ], 422);
                }

                // ✅ Delete child records first
                DB::table('quotation_items')
                    ->where('quotation_id', $quotationId)
                    ->delete();

                DB::table('quotation_lifecycles')
                    ->where('quotation_id', $quotationId)
                    ->delete();

                // ✅ Delete main quotation
                DB::table('quotations')
                    ->where('quotation_id', $quotationId)
                    ->where('business_id', $request->business_id)
                    ->delete();

                return HttpStatus::success('Quotation and related data deleted successfully');
            });
        } catch (\Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    public function getQuotationlifecycle($quotationId)
    {
        try {
            $lifecycle = QuotationLifecycle::where('quotation_id', $quotationId)
                ->orderBy('created_at', 'asc')
                ->get();

            return HttpStatus::success('Quotation lifecycle retrieved successfully', [
                'lifecycle' => $lifecycle
            ]);
        } catch (\Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    public function getPaymentTerms(Request $request, ?string $businessId)
    {

        $payment = PaymentTerm::where('business_id', $businessId)
            ->where('reference_type', 'QUOTATION')
            ->get();
        return response()->json([
            'success' => true,
            'message' => 'Payment terms retrieved successfully',
            'data' => $payment
        ]);
        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'No payment terms found for this business',
            ]);
        }
    }

    public function draftQuotations(Request $request, ?string $quotationId)
    {
        /*
    |--------------------------------------------------------------------------
    | NORMALIZE ENUMS TO UPPERCASE BEFORE VALIDATION
    |--------------------------------------------------------------------------
    */
        if ($request->has('quotation_items')) {
            $items = array_map(function ($item) {
                if (isset($item['discount_type'])) {
                    $item['discount_type'] = strtoupper($item['discount_type']);
                }
                if (isset($item['tax_type'])) {
                    $item['tax_type'] = strtoupper($item['tax_type']);
                }
                return $item;
            }, $request->quotation_items);

            $request->merge(['quotation_items' => $items]);
        }

        /*
    |--------------------------------------------------------------------------
    | VALIDATION — Only business_id is hard required
    |--------------------------------------------------------------------------
    */
        $validator = Validator::make(array_merge($request->all(), ['quotation_id' => $quotationId]), [
            'business_id'                       => 'required|exists:business_profiles,business_id',
            'quotation_id'                       => 'required|exists:quotations,quotation_id',

            'quotation_number'                  => 'nullable|string|max:50',
            'customer_id'                       => 'nullable|exists:customers,customer_id',
            'quotation_date'                    => 'nullable|date',
            'valid_until'                       => 'nullable|date',
            'place_of_supply'                   => 'nullable|string|max:100',

            'seller_info'                       => 'nullable|array',
            'buyer_info'                        => 'nullable|array',
            'authorised_sign_details'           => 'nullable|array',
            'quotation_meta_data'               => 'nullable|array',
            'bank_details'                      => 'nullable|array',

            'subtotal'                          => 'nullable|numeric|min:0',
            'tax_amount'                        => 'nullable|numeric|min:0',
            'total_amount'                      => 'nullable|numeric|min:0',

            'quotation_source'                  => 'nullable|string|max:50',
            'internal_note'                     => 'nullable|string',
            'converted_purchase_order_id'       => 'nullable|exists:purchase_orders,purchase_order_id',
            'cancelled_at'                      => 'nullable|date',
            'cancel_reason'                     => 'nullable|string',

            'payment_terms'                         => 'nullable|array',
            'payment_terms.payment_term_id'         => 'nullable|exists:payment_terms,payment_term_id',
            'payment_terms.payment_type'            => 'nullable|string',
            'payment_terms.payment_percentage'      => 'nullable|numeric',
            'payment_terms.payment_amount'          => 'nullable|numeric',
            'payment_terms.credit_days'             => 'nullable|integer',
            'payment_terms.due_date'                => 'nullable|date',
            'payment_terms.term_sequence'           => 'nullable|integer',
            'payment_terms.remarks'                 => 'nullable|string',

            'quotation_items'                           => 'nullable|array',
            'quotation_items.*.inventory_id'            => 'nullable|exists:inventories,inventory_id',
            'quotation_items.*.quantity'                => 'nullable|numeric|min:0',
            'quotation_items.*.unit_price'              => 'nullable|numeric|min:0',
            'quotation_items.*.discount_type'           => 'nullable|in:AMOUNT,PERCENTAGE',
            'quotation_items.*.discount_amount'         => 'nullable|numeric|min:0',
            'quotation_items.*.tax_type'                => 'nullable|in:IGST,CGST_SGST',
            'quotation_items.*.igst_amount'             => 'nullable|numeric|min:0',
            'quotation_items.*.cgst_amount'             => 'nullable|numeric|min:0',
            'quotation_items.*.sgst_amount'             => 'nullable|numeric|min:0',
            'quotation_items.*.total_amount'            => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        DB::beginTransaction();

        try {

            /*
        |--------------------------------------------------------------------------
        | FETCH & LOCK QUOTATION
        |--------------------------------------------------------------------------
        */
            $quotation = DB::table('quotations')
                ->where('quotation_id', $quotationId)
                ->where('business_id', $request->business_id)
                ->lockForUpdate()
                ->first();

            if (!$quotation) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Quotation not found',
                ], 404);
            }

            if ($quotation->quotation_locked) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Quotation is locked and cannot be modified',
                ], 403);
            }

            /*
        |--------------------------------------------------------------------------
        | DUPLICATE QUOTATION NUMBER CHECK
        |--------------------------------------------------------------------------
        */
            if ($request->filled('quotation_number')) {
                $exists = DB::table('quotations')
                    ->where('business_id', $request->business_id)
                    ->where('quotation_number', $request->quotation_number)
                    ->where('quotation_id', '!=', $quotationId)
                    ->exists();

                if ($exists) {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => 'Quotation number already exists',
                    ], 409);
                }
            }

            /*
        |--------------------------------------------------------------------------
        | PAYMENT TERMS — CREATE or UPDATE (only if sent)
        |--------------------------------------------------------------------------
        */
            $paymentTermId = $quotation->payment_term_id;

            if ($request->filled('payment_terms') && !empty($request->payment_terms)) {

                $pt = $request->payment_terms;

                if (empty($pt['payment_term_id'])) {

                    $paymentTermId = (string) Str::uuid();

                    DB::table('payment_terms')->insert([
                        'payment_term_id'    => $paymentTermId,
                        'business_id'        => $request->business_id,
                        'reference_id'       => $quotationId,
                        'reference_type'     => 'QUOTATION',
                        'payment_type'       => $pt['payment_type'] ?? null,
                        'payment_percentage' => $pt['payment_percentage'] ?? null,
                        'payment_amount'     => $pt['payment_amount'] ?? null,
                        'credit_days'        => $pt['credit_days'] ?? null,
                        'due_date'           => $pt['due_date'] ?? null,
                        'term_sequence'      => $pt['term_sequence'] ?? 1,
                        'remarks'            => $pt['remarks'] ?? null,
                        'created_at'         => now(),
                        'updated_at'         => now(),
                    ]);
                } else {

                    $paymentTermId = $pt['payment_term_id'];

                    DB::table('payment_terms')
                        ->where('payment_term_id', $paymentTermId)
                        ->update([
                            'payment_type'       => $pt['payment_type'] ?? null,
                            'payment_percentage' => $pt['payment_percentage'] ?? null,
                            'payment_amount'     => $pt['payment_amount'] ?? null,
                            'credit_days'        => $pt['credit_days'] ?? null,
                            'due_date'           => $pt['due_date'] ?? null,
                            'term_sequence'      => $pt['term_sequence'] ?? 1,
                            'remarks'            => $pt['remarks'] ?? null,
                            'updated_at'         => now(),
                        ]);
                }
            }

            /*
        |--------------------------------------------------------------------------
        | BUILD UPDATE PAYLOAD
        |--------------------------------------------------------------------------
        */
            $updateData = [
                'quotation_number'            => $request->quotation_number              ?? $quotation->quotation_number,
                'customer_id'                 => $request->customer_id                   ?? $quotation->customer_id,
                'quotation_date'              => $request->quotation_date                ?? $quotation->quotation_date,
                'valid_until'                 => $request->valid_until                   ?? $quotation->valid_until,
                'place_of_supply'             => $request->place_of_supply               ?? $quotation->place_of_supply,

                'seller_info'                 => json_encode($request->seller_info             ?? json_decode($quotation->seller_info, true)),
                'buyer_info'                  => json_encode($request->buyer_info              ?? json_decode($quotation->buyer_info, true)),
                'authorised_sign_details'     => json_encode($request->authorised_sign_details ?? json_decode($quotation->authorised_sign_details, true)),
                'quotation_meta_data'         => json_encode($request->quotation_meta_data     ?? json_decode($quotation->quotation_meta_data, true)),
                'bank_details'                => json_encode($request->bank_details            ?? json_decode($quotation->bank_details, true)),

                'payment_term_id'             => $paymentTermId,

                'subtotal'                    => $request->subtotal                      ?? $quotation->subtotal,
                'tax_amount'                  => $request->tax_amount                    ?? $quotation->tax_amount,
                'total_amount'                => $request->total_amount                  ?? $quotation->total_amount,

                'quotation_source'            => $request->quotation_source              ?? $quotation->quotation_source,
                'internal_note'               => $request->internal_note                 ?? $quotation->internal_note,

                'converted_purchase_order_id' => $request->converted_purchase_order_id  ?? $quotation->converted_purchase_order_id,
                'cancelled_at'                => $request->cancelled_at                  ?? $quotation->cancelled_at,
                'cancel_reason'               => $request->cancel_reason                 ?? $quotation->cancel_reason,

                'current_status'              => 'DRAFT',
                'quotation_locked'            => 0,
                'updated_at'                  => now(),
            ];

            DB::table('quotations')
                ->where('quotation_id', $quotationId)
                ->update($updateData);

            /*
        |--------------------------------------------------------------------------
        | QUOTATION ITEMS — Replace all if sent, skip if not sent
        |--------------------------------------------------------------------------
        */
            if ($request->has('quotation_items')) {

                DB::table('quotation_items')
                    ->where('quotation_id', $quotationId)
                    ->delete();

                if (!empty($request->quotation_items)) {

                    $itemsToInsert = [];

                    foreach ($request->quotation_items as $item) {
                        $itemsToInsert[] = [
                            'quotation_item_id' => (string) Str::uuid(),
                            'quotation_id'      => $quotationId,
                            'inventory_id'      => $item['inventory_id']    ?? null,
                            'quantity'          => $item['quantity']         ?? null,
                            'unit_price'        => $item['unit_price']       ?? null,
                            'discount_type'     => $item['discount_type']    ?? null, // already uppercased above
                            'discount_amount'   => $item['discount_amount']  ?? null,
                            'tax_type'          => $item['tax_type']         ?? null, // already uppercased above
                            'igst_amount'       => $item['igst_amount']      ?? null,
                            'cgst_amount'       => $item['cgst_amount']      ?? null,
                            'sgst_amount'       => $item['sgst_amount']      ?? null,
                            'total_amount'      => $item['total_amount']     ?? null,
                            'created_at'        => now(),
                        ];
                    }

                    DB::table('quotation_items')->insert($itemsToInsert);
                }
            }

            /*
        |--------------------------------------------------------------------------
        | LIFECYCLE LOG
        |--------------------------------------------------------------------------
        */
            DB::table('quotation_lifecycles')->insert([
                'lifecycle_id'  => (string) Str::uuid(),
                'quotation_id'  => $quotationId,
                'status_tag'    => 'DRAFT_UPDATED',
                'action_by'     => 'SELLER',
                'action_by_id'  => $request->business_id,
                'remarks'       => 'Draft saved',
                'created_at'    => now(),
            ]);

            DB::commit();

            return response()->json([
                'success'   => true,
                'message'   => 'Quotation saved as draft',
                'data'      => [
                    'business_id'      => $request->business_id,
                    'quotation_id'     => $quotationId,
                    'quotation_number' => $updateData['quotation_number'],
                    'current_status'   => 'DRAFT',
                ],
            ], 200);
        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Something went wrong',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }
    public function publishQuotation(Request $request, ?string $quotationId)
    {
        $validator = Validator::make($request->all(), [

            'business_id' => 'required|exists:business_profiles,business_id',

            'quotation_number' => 'nullable|string|max:50',
            'quotation_date'   => 'nullable|date',
            'quotation_validity' => 'nullable|date',

            // ✅ FIX: payment_term must be array
            'payment_term' => 'required|array',
            'payment_term.payment_term_id' => 'nullable|exists:payment_terms,payment_term_id',
            'payment_term.payment_type' => 'required|string',
            'payment_term.payment_percentage' => 'nullable|numeric',
            'payment_term.payment_amount' => 'nullable|numeric',
            'payment_term.credit_days' => 'nullable|integer',
            'payment_term.due_date' => 'nullable|date',
            'payment_term.remarks' => 'nullable|string',

            'current_status' => 'required|in:draft,publish'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first()
            ], 400);
        }

        DB::beginTransaction();

        try {

            // 🔍 Get quotation
            $quotation = DB::table('quotations')
                ->where('quotation_id', $quotationId)
                ->lockForUpdate()
                ->first();

            if (!$quotation) {
                return response()->json([
                    'success' => false,
                    'message' => 'Quotation not found'
                ], 404);
            }

            $status = strtolower($request->current_status);
            $isDraft = $status === 'draft';

            // 🚫 Prevent editing if already published
            // if (!$isDraft) {
            //     return response()->json([
            //         'success' => false,
            //         'message' => 'Quotation already published'
            //     ], 400);
            // }

            // ✅ Safe payment term access
            $paymentTermData = $request->input('payment_term', []);

            if (empty($paymentTermData)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Payment term is required'
                ], 400);
            }

            $paymentTermId = null;

            /*
        |--------------------------------------------------------------------------
        | CREATE PAYMENT TERM
        |--------------------------------------------------------------------------
        */
            if (empty($paymentTermData['payment_term_id'])) {

                $paymentTermId = Str::uuid();

                DB::table('payment_terms')->insert([
                    'payment_term_id'    => $paymentTermId,
                    'business_id'       => $request->business_id,
                    'reference_id'      => $quotationId,
                    'reference_type'    => 'QUOTATION',
                    'payment_type'      => $paymentTermData['payment_type'],
                    'payment_percentage' => $paymentTermData['payment_percentage'] ?? null,
                    'payment_amount'    => $paymentTermData['payment_amount'] ?? null,
                    'credit_days'       => $paymentTermData['credit_days'] ?? null,
                    'due_date'          => $paymentTermData['due_date'] ?? null,
                    'term_sequence'     => 1,
                    'remarks'           => $paymentTermData['remarks'] ?? null,
                    'created_at'        => now(),
                    'updated_at'        => now(),
                ]);
            }

            /*
        |--------------------------------------------------------------------------
        | UPDATE PAYMENT TERM
        |--------------------------------------------------------------------------
        */ else {

                $paymentTermId = $paymentTermData['payment_term_id'];

                DB::table('payment_terms')
                    ->where('payment_term_id', $paymentTermId)
                    ->update([
                        'payment_type'       => $paymentTermData['payment_type'],
                        'payment_percentage' => $paymentTermData['payment_percentage'] ?? null,
                        'payment_amount'     => $paymentTermData['payment_amount'] ?? null,
                        'credit_days'        => $paymentTermData['credit_days'] ?? null,
                        'due_date'           => $paymentTermData['due_date'] ?? null,
                        'remarks'            => $paymentTermData['remarks'] ?? null,
                        'updated_at'         => now(),
                    ]);
            }

            /*
        |--------------------------------------------------------------------------
        | UPDATE QUOTATION (SAFE)
        |--------------------------------------------------------------------------
        */
            $updateData = [
                'business_id'      => $request->business_id,
                'payment_term_id'  => $paymentTermId,
                'current_status'   => $isDraft ? 'DRAFT' : 'PUBLISHED',
                'quotation_locked' => $isDraft ? 0 : 1,
                'updated_at'       => now(),
                'last_action_at'   => now(),
            ];

            if ($request->filled('quotation_number')) {
                $updateData['quotation_number'] = $request->quotation_number;
            }

            if ($request->filled('quotation_date')) {
                $updateData['quotation_date'] = $request->quotation_date;
            }

            if ($request->filled('quotation_validity')) {
                $updateData['quotation_validity'] = $request->quotation_validity;
            }

            DB::table('quotations')
                ->where('quotation_id', $quotationId)
                ->update($updateData);

            /*
        |--------------------------------------------------------------------------
        | LIFECYCLE ENTRY
        |--------------------------------------------------------------------------
        */
            DB::table('quotation_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'quotation_id' => $quotationId,
                'status_tag'   => $isDraft ? 'DRAFT_SAVED' : 'PUBLISHED',
                'action_by'    => 'SELLER',
                'action_by_id' => $request->business_id,
                'remarks'      => $isDraft ? 'Draft updated' : 'Quotation published',
                'created_at'   => now(),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => $isDraft
                    ? 'Quotation saved as draft successfully'
                    : 'Quotation published successfully',
                'data' => [
                    'quotation_id'   => $quotationId,
                    'payment_term_id' => $paymentTermId,
                    'current_status' => $isDraft ? 'DRAFT' : 'PUBLISHED',
                    'quotation_locked' => $isDraft ? 0 : 1,
                ]
            ]);
        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Something went wrong',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    public function revertToDraft(Request $request, $quotationId)
    {
        $request->validate([
            'business_id' => 'required|exists:business_profiles,business_id',
        ]);

        $quotation = Quotation::where('quotation_id', $quotationId)
            ->where('business_id', $request->business_id)
            ->first();
        if (!$quotation) {
            return response()->json([
                'success' => false,
                'message' => 'Quotation not found'
            ]);
        }

        if ($quotation->current_status != 'PUBLISHED') {
            return response()->json([
                'success' => false,
                'message' => 'Only published quotation can be reverted to draft'
            ]);
        }

        $quotation->current_status = 'DRAFT';
        $quotation->quotation_locked = 0;
        $quotation->save();
        return response()->json([
            'success' => true,
            'message' => 'Quotation reverted to draft successfully'
        ]);
    }
}
