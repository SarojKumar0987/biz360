<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\Business;
use App\Models\Inventory;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseOrder;
use App\Models\Customer;
use App\Models\BusinessProfile;
use App\Models\PurchaseOrderItem;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use App\Mail\SalesInvoiceMail;
use App\Models\PurchaseOrderLifecycle;

class PurchaseorderController extends Controller
{
    public function sendQuotation(Request $request)
    {
        $request->validate([
            'quotation_id'        => 'required|uuid|exists:quotations,quotation_id',
            'business_id'         => 'required|uuid|exists:business_profiles,business_id',
            'customer_id'         => 'required|uuid|exists:customers,customer_id',

        ]);

        DB::beginTransaction();

        try {

            // =========================
            // STEP 1: FETCH QUOTATION
            // =========================
            $quotation = Quotation::where('quotation_id', $request->quotation_id)
                ->where('business_id', $request->business_id)
                ->first();

            if (!$quotation || $quotation->current_status !== 'PUBLISHED') {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Invalid quotation or not in PUBLISHED state'
                ], 400);
            }

            // =========================
            // STEP 2: CUSTOMER CHECK
            // =========================
            $customer = Customer::find($request->customer_id);

            if (!$customer) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Invalid quotation or customer details'
                ], 400);
            }

            $matchedBusiness = null;

            if ($customer->gstin) {
                $matchedBusiness = BusinessProfile::where('gstin', $customer->gstin)
                    ->where('verified', 1)
                    ->first();
            }

            // =========================
            // STEP 3: NOTIFICATION LOGIC
            // =========================
            $sendInApp = false;
            $sendEmail = true; // always true

            if ($matchedBusiness) {
                $sendInApp = true;
                DB::table('notification')->insert([
                    'notification_id' => Str::uuid(),
                    'business_id'     => $matchedBusiness->business_id,
                    'event_type'       => 'SENT_QUOTATION',
                    'title'           => 'New Quotation Received',
                    'description'         => 'You have received a new quotation',
                    'entity_type'            => 'QUOTATION',
                    'icon'            => $request->current_status === 'ACCEPTED' ? 'check-circle' : 'x-circle',
                    'channel'         => 'IN_APP',

                    'entity_id'    => $quotation->quotation_id,
                    'triggered_at'    => now(),
                ]);
            }

            // 📧 Email (Dummy placeholder)
            // Mail::to($customer->email)->send(new QuotationMail($quotation));

            // =========================
            // STEP 4: UPDATE STATUS
            // =========================
            $quotation->update([
                'current_status'   => 'SENT',
                'quotation_locked' => $matchedBusiness ? 0 : 1,
            ]);

            // =========================
            // STEP 5: LIFECYCLE ENTRY
            // =========================
            DB::table('quotation_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'quotation_id' => $quotation->quotation_id,
                'status_tag'   => 'SENT',
                'action_by'    => 'SELLER',
                'remarks'      => 'Quotation sent to customer',
                'created_at'   => now(),
            ]);

            DB::commit();

            // =========================
            // SUCCESS RESPONSE
            // =========================
            return response()->json([
                'status' => 'success',
                'message' => 'Quotation sent successfully',
                'quotation_id' => $quotation->quotation_id,
                'current_status' => 'SENT',
                'notification' => [
                    'in_app' => $sendInApp,
                    'email'  => $sendEmail
                ]
            ]);
        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'status' => 'error',
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function index(Request $request, ?string $buyer_business_id = null)
    {
        // Get buyer business id (from route or auth)
        $buyerId = $buyer_business_id ?? $request->user()?->business_id ?? null;

        if (!$buyerId) {
            return response()->json([
                'success' => false,
                'message' => 'Buyer Business ID is required.'
            ], 400);
        }

        try {
            $query = PurchaseOrder::query()
                ->where('buyer_business_id', $buyerId);

            //  Search
            $query->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->input('search');
                $q->where(function ($sub) use ($search) {
                    $sub->where('purchase_order_number', 'like', "%{$search}%")
                        ->orWhere('current_status', 'like', "%{$search}%");
                });
            });

            //  Status filter
            $query->when($request->filled('status'), function ($q) use ($request) {
                $status = $request->input('status');
                is_array($status)
                    ? $q->whereIn('current_status', $status)
                    : $q->where('current_status', $status);
            });

            //  Date filters
            $query->when($request->filled('date_from'), function ($q) use ($request) {
                $q->whereDate('created_at', '>=', $request->input('date_from'));
            });

            $query->when($request->filled('date_to'), function ($q) use ($request) {
                $q->whereDate('created_at', '<=', $request->input('date_to'));
            });

            //  Amount filters
            $query->when($request->filled('min_amount'), function ($q) use ($request) {
                $q->where('total_amount', '>=', $request->input('min_amount'));
            });

            $query->when($request->filled('max_amount'), function ($q) use ($request) {
                $q->where('total_amount', '<=', $request->input('max_amount'));
            });

            //  Sorting
            $sortBy = $request->input('sort_by', 'created_at');
            $sortDir = $request->input('sort_dir', 'desc');

            $allowedSorts = ['created_at', 'total_amount', 'purchase_order_number', 'current_status'];

            if (in_array($sortBy, $allowedSorts)) {
                $query->orderBy($sortBy, $sortDir === 'asc' ? 'asc' : 'desc');
            }

            //  Pagination
            $perPage = (int) $request->input('per_page', 10);
            $purchaseOrders = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'message' => 'Purchase orders retrieved successfully.',
                'data' => $purchaseOrders->items(),
                'pagination' => [
                    'current_page' => $purchaseOrders->currentPage(),
                    'last_page' => $purchaseOrders->lastPage(),
                    'per_page' => $purchaseOrders->perPage(),
                    'total' => $purchaseOrders->total(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // purchase order get by id
    public function getPurchaseOrderById(Request $request, ?string $purchase_order_id)
    {
        $request->validate([
            'business_id' => 'required|exists:business_profiles,business_id',
        ]);

        try {

            $purchaseOrder = PurchaseOrder::with(['items.inventory'])
                ->where('purchase_order_id', $purchase_order_id)
                ->first();

            if (!$purchaseOrder) {
                return response()->json([
                    'status' => false,
                    'message' => 'Purchase Order not found'
                ], 404);
            }

            /*
        |--------------------------------------------------------------------------
        | ITEMS
        |--------------------------------------------------------------------------
        */
            $items = $purchaseOrder->items->map(function ($item) {

                $base = $item->unit_price * $item->quantity;

                $discount = 0;
                if ($item->discount_type === 'PERCENTAGE') {
                    $discount = ($base * $item->discount_amount) / 100;
                } else {
                    $discount = $item->discount_amount ?? 0;
                }

                return [
                    'purchase_order_item_id' => $item->purchase_order_item_id,
                    'inventory_id'           => $item->inventory_id,

                    //  FULL INVENTORY OBJECT
                    'inventory' => $item->inventory ? [
                        'inventory_id'    => $item->inventory->inventory_id,
                        'item_name'       => $item->inventory->item_name,
                        'sku_item'        => $item->inventory->sku_item,
                        'hsn_code'        => $item->inventory->hsn_code,
                        'unit_price'      => $item->inventory->unit_price ?? null,
                        'unit_of_measure' => $item->inventory->unit_of_measure,
                        'selling_price'   => $item->inventory->selling_price ?? null,
                        'purchase_price'  => $item->inventory->purchase_price ?? null,
                        'tax_rate'        => $item->inventory->tax_rate ?? null,
                        'igst_rate'       => $item->inventory->igst_rate ?? null,
                        'cgst_rate'       => $item->inventory->cgst_rate ?? null,
                        'sgst_rate'       => $item->inventory->sgst_rate ?? null,
                        'description'     => $item->inventory->description ?? null,
                        'created_at'      => $item->inventory->created_at,
                        'updated_at'      => $item->inventory->updated_at,
                    ] : null,

                    // Quick fields
                    'item_name'       => $item->inventory->item_name ?? null,
                    'hsn_code'        => $item->inventory->hsn_code ?? null,
                    'unit_of_measure' => $item->inventory->unit_of_measure ?? null,

                    'unit_price'      => $item->unit_price,
                    'quantity'        => $item->quantity,
                    'discount_type'   => $item->discount_type,
                    'discount_amount' => $item->discount_amount,
                    'tax_type'        => $item->tax_type,
                    'taxable_value'   => $base - $discount,
                    'igst_amount'     => $item->igst_amount,
                    'cgst_amount'     => $item->cgst_amount,
                    'sgst_amount'     => $item->sgst_amount,
                    'total_amount'    => $item->total_amount,
                    'created_at'      => $item->created_at,
                ];
            });

            /*
        |--------------------------------------------------------------------------
        | PAYMENT TERMS
        |--------------------------------------------------------------------------
        */
            $paymentTerms = DB::table('payment_terms')
                ->where('reference_id', $purchase_order_id)
                ->where('reference_type', 'PURCHASE_ORDER')
                ->orderBy('term_sequence')
                ->get();

            /*
        |--------------------------------------------------------------------------
        | LIFECYCLES
        |--------------------------------------------------------------------------
        */
            $lifecycles = DB::table('purchase_order_lifecycles')
                ->where('purchase_order_id', $purchase_order_id)
                ->orderBy('created_at', 'desc')
                ->get();

            /*
        |--------------------------------------------------------------------------
        | FINAL RESPONSE
        |--------------------------------------------------------------------------
        */
            return response()->json([
                'status' => true,
                'message' => 'Purchase Order fetched successfully',
                'data' => [
                    'purchase_order' => [

                        // BASIC
                        'purchase_order_id'     => $purchaseOrder->purchase_order_id,
                        'purchase_order_number' => $purchaseOrder->purchase_order_number,
                        'quotation_id'          => $purchaseOrder->quotation_id,
                        'buyer_business_id'     => $purchaseOrder->buyer_business_id,
                        'seller_business_id'    => $purchaseOrder->seller_business_id,

                        // DATES
                        'order_date'       => $purchaseOrder->order_date,
                        'place_of_supply'  => $purchaseOrder->place_of_supply,

                        // PARTY INFO
                        'seller_info' => $purchaseOrder->seller_info,
                        'buyer_info'  => $purchaseOrder->buyer_info,

                        // META
                        'internal_note' => $purchaseOrder->internal_note,

                        // AMOUNTS
                        'subtotal'     => $purchaseOrder->subtotal,
                        'tax_amount'   => $purchaseOrder->tax_amount,
                        'total_amount' => $purchaseOrder->total_amount,

                        // STATUS
                        'current_status' => $purchaseOrder->current_status,
                        'po_locked'      => (bool) $purchaseOrder->po_locked,

                        // EXTRA
                        'cancelled_at'  => $purchaseOrder->cancelled_at,
                        'cancel_reason' => $purchaseOrder->cancel_reason,

                        'created_at' => $purchaseOrder->created_at,
                        'updated_at' => $purchaseOrder->updated_at,

                        // RELATIONS
                        'items' => $items,
                        'payment_terms' => $paymentTerms,
                        'lifecycles' => $lifecycles,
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

    public function getPurchaseOrderItems(Request $request, ?string $purchaseOrderId)
    {
        try {
            //  Validate purchaseOrderId
            if (!$purchaseOrderId) {
                return response()->json([
                    'status' => false,
                    'message' => 'purchase_order_id is required'
                ], 400);
            }

            //  Check if purchase order exists
            $purchaseOrder = PurchaseOrder::where('purchase_order_id', $purchaseOrderId)->first();

            if (!$purchaseOrder) {
                return response()->json([
                    'status' => false,
                    'message' => 'Purchase order not found'
                ], 404);
            }

            $items = PurchaseOrderItem::with('inventory')
                ->where('purchase_order_id', $purchaseOrderId)
                ->get()
                ->map(function ($poi) {

                    $base = $poi->unit_price * $poi->quantity;

                    //  Discount calculation
                    if (strtoupper($poi->discount_type) === 'PERCENTAGE') {
                        $discount = ($base * $poi->discount_amount) / 100;
                    } else {
                        $discount = $poi->discount_amount ?? 0;
                    }

                    return [
                        'purchase_order_item_id' => $poi->purchase_order_item_id,
                        'purchase_order_id' => $poi->purchase_order_id,
                        'inventory_id' => $poi->inventory_id,
                        'quantity' => $poi->quantity,
                        'unit_price' => $poi->unit_price,
                        'igst_amount' => $poi->igst_amount,
                        'cgst_amount' => $poi->cgst_amount,
                        'sgst_amount' => $poi->sgst_amount,
                        'total_amount' => $poi->total_amount,
                        'discount_type' => $poi->discount_type,
                        'discount_amount' => $poi->discount_amount,
                        'tax_type' => $poi->tax_type,

                        // Calculated field
                        'taxable_value' => $base - $discount,

                        'created_at' => $poi->created_at,

                        // Inventory relation
                        'inventory' => $poi->inventory,
                    ];
                });

            return HttpStatus::success('Purchase order items retrieved successfully', [
                'items' => $items
            ]);
        } catch (\Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    public function getPurchaseOrderLifecycle(?string $purchase_order_id)
    {
        try {
            $lifecycle = PurchaseOrderLifecycle::where('purchase_order_id', $purchase_order_id)
                ->orderBy('created_at', 'asc')
                ->get();

            return HttpStatus::success('Purchase Order lifecycle retrieved successfully', [
                'lifecycle' => $lifecycle
            ]);
        } catch (\Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
    public function negotiateQuotation(Request $request)
    {
        $request->validate([
            'quotation_id' => 'required|uuid|exists:quotations,quotation_id',
            'buyer_business_id' => 'required|uuid|exists:business_profiles,business_id',
            'action' => 'required|in:NEGOTIATE',
            'remarks' => 'nullable|string',
            'update_requested_items' => 'required|array|min:1',
            'update_requested_items.*.quotation_linked_item_id' => 'required|uuid|exists:quotation_items,quotation_item_id',
            'update_requested_items.*.quantity' => 'required|numeric|min:1',
            'update_requested_items.*.unit_price' => 'required|numeric|min:0',
        ]);

        DB::beginTransaction();

        try {

            // =========================
            // FETCH QUOTATION
            // =========================
            $quotation = Quotation::with('items')
                ->where('quotation_id', $request->quotation_id)
                ->first();

            if (!$quotation) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Quotation not found'
                ], 404);
            }

            // =========================
            // CHECK NEGOTIATION ROUNDS
            // =========================
            $lastRound = DB::table('quotation_negotiations')
                ->where('quotation_id', $quotation->quotation_id)
                ->max('negotiation_round');

            $nextRound = $lastRound ? $lastRound + 1 : 1;

            if ($nextRound > 3) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Maximum 3 negotiation rounds allowed'
                ], 400);
            }

            // =========================
            // UPDATE ITEMS
            // =========================
            $updatedItems = [];
            $newSubtotal = 0;

            foreach ($request->update_requested_items as $itemData) {

                $item = QuotationItem::where('quotation_item_id', $itemData['quotation_linked_item_id'])
                    ->where('quotation_id', $quotation->quotation_id)
                    ->first();

                if (!$item) continue;

                $totalAmount = $itemData['quantity'] * $itemData['unit_price'];

                $item->update([
                    'quantity'     => $itemData['quantity'],
                    'unit_price'   => $itemData['unit_price'],
                    'total_amount' => $totalAmount,
                ]);

                $newSubtotal += $totalAmount;

                $updatedItems[] = [
                    'quotation_item_id' => $item->quotation_item_id,
                    'quantity' => $itemData['quantity'],
                    'unit_price' => $itemData['unit_price'],
                    'total_amount' => $totalAmount
                ];
            }

            // =========================
            // UPDATE QUOTATION TOTAL
            // =========================
            $taxAmount = $newSubtotal * 0.18; // example GST
            $totalAmount = $newSubtotal + $taxAmount;

            $quotation->update([
                'subtotal' => $newSubtotal,
                'tax_amount' => $taxAmount,
                'total_amount' => $totalAmount,
                'current_status' => 'NEGOTIATION',
                'quotation_locked' => false,
            ]);

            // =========================
            // INSERT NEGOTIATION ENTRY
            // =========================
            DB::table('quotation_negotiations')->insert([
                'negotiation_id' => Str::uuid(),
                'quotation_id' => $quotation->quotation_id,
                'negotiation_round' => $nextRound,
                'proposed_by' => 'BUYER',
                'proposed_total_amount' => $totalAmount,
                'remarks' => $request->remarks,
                'negotiation_status' => 'OPEN',
                'created_at' => now(),
            ]);

            // =========================
            // LIFECYCLE ENTRY
            // =========================
            DB::table('quotation_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'quotation_id' => $quotation->quotation_id,
                'status_tag' => 'NEGOTIATION',
                'action_by' => 'BUYER',
                'remarks' => $request->remarks,
                'created_at' => now(),
            ]);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Quotation updated for negotiation',
                'quotation_id' => $quotation->quotation_id,
                'current_status' => 'NEGOTIATION',
                'updated_requested_items' => $updatedItems
            ]);
        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'status' => 'error',
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Accept Quotation
    public function acceptQuotation(Request $request)
    {
        $request->validate([
            'quotation_id'       => 'required|uuid|exists:quotations,quotation_id',
            'buyer_business_id'  => 'required|uuid|exists:business_profiles,business_id',
            'remarks'            => 'nullable|string'
        ]);

        DB::beginTransaction();

        try {

            $quotation = Quotation::with('items.inventory')
                ->where('quotation_id', $request->quotation_id)
                ->first();

            if (!$quotation) {
                return response()->json([
                    'status' => false,
                    'message' => 'Quotation not found'
                ], 404);
            }

            // 🔒 Prevent wrong flow
            if ($quotation->quotation_locked) {
                return response()->json([
                    'status' => false,
                    'message' => 'Quotation already locked'
                ], 400);
            }

            if ($quotation->current_status !== 'SENT') {
                return response()->json([
                    'status' => false,
                    'message' => 'Only SENT quotation can be accepted'
                ], 400);
            }

            // FIND BUYER BUSINESS
            $customer = Customer::find($quotation->customer_id);

            $matchedBusiness = null;
            if ($customer && $customer->gstin) {
                $matchedBusiness = BusinessProfile::where('gstin', $customer->gstin)
                    ->where('verified', 1)
                    ->first();
            }

            if (!$matchedBusiness) {
                return response()->json([
                    'status' => false,
                    'message' => 'Buyer business not found'
                ], 404);
            }

            //  CREATE PO
            $purchaseOrder = PurchaseOrder::create([
                'purchase_order_id'     => Str::uuid(),
                'purchase_order_number' => 'PO-' . strtoupper(Str::random(8)),
                'quotation_id'          => $quotation->quotation_id,
                'buyer_business_id'     => $matchedBusiness->business_id,
                'seller_business_id'    => $quotation->business_id,
                'payment_term_id'       => $quotation->payment_term_id,
                'order_date'            => $quotation->quotation_date,
                'place_of_supply'       => $quotation->place_of_supply,
                'seller_info'           => $quotation->seller_info,
                'buyer_info'            => $quotation->buyer_info,
                'subtotal'              => $quotation->subtotal,
                'tax_amount'            => $quotation->tax_amount,
                'total_amount'          => $quotation->total_amount,
                'current_status'        => 'DRAFT',
                'created_at'            => now(),
                'updated_at'            => now(),
            ]);

            foreach ($quotation->items as $item) {

                $inventoryItem = Inventory::firstOrCreate(
                    [
                        'sku_item' => $item->inventory->sku_item, // ONLY UNIQUE FIELD
                    ],
                    [
                        'inventory_id'     => Str::uuid(),
                        'business_id'      => $matchedBusiness->business_id,
                        'item_name'        => $item->inventory->item_name,
                        'hsn_code'         => $item->inventory->hsn_code,
                        'unit_of_measure'  => $item->inventory->unit_of_measure,
                        'unit_price'       => $item->unit_price,
                        'igst_rate'        => $item->inventory->igst_rate,
                        'cgst_rate'        => $item->inventory->cgst_rate,
                        'sgst_rate'        => $item->inventory->sgst_rate,
                    ]
                );

                PurchaseOrderItem::create([
                    'purchase_order_item_id' => Str::uuid(),
                    'purchase_order_id'      => $purchaseOrder->purchase_order_id,
                    'inventory_id'           => $inventoryItem->inventory_id,

                    'quantity'        => $item->quantity,
                    'unit_price'      => $item->unit_price,
                    'hsn_code'        => $item->inventory->hsn_code,
                    'discount_type'   => $item->discount_type,
                    'discount_amount' => $item->discount_amount,
                    'unit_of_measure' => $item->inventory->unit_of_measure,
                    'tax_type'        => $item->tax_type,
                    'igst_amount'     => $item->igst_amount,
                    'cgst_amount'     => $item->cgst_amount,
                    'sgst_amount'     => $item->sgst_amount,

                    'total_amount'    => $item->total_amount,

                    'created_at'      => now(),
                ]);
            }

            $quotationPaymentTerms = DB::table('payment_terms')
                ->where('reference_id', $quotation->quotation_id)
                ->where('reference_type', 'QUOTATION')
                ->get();

            foreach ($quotationPaymentTerms as $term) {
                DB::table('payment_terms')->insert([
                    'payment_term_id'    => Str::uuid(),
                    'business_id'        => $term->business_id,
                    'reference_id'       => $purchaseOrder->purchase_order_id, //  NEW PO ID
                    'reference_type'     => 'PURCHASE_ORDER',                  //  IMPORTANT
                    'payment_type'       => $term->payment_type,
                    'payment_percentage' => $term->payment_percentage,
                    'payment_amount'     => $term->payment_amount,
                    'credit_days'        => $term->credit_days,
                    'due_date'           => $term->due_date,
                    'term_sequence'      => $term->term_sequence,
                    'remarks'            => $term->remarks,
                    'created_at'         => now(),
                    'updated_at'         => now(),
                ]);
            }

            //  UPDATE QUOTATION
            $quotation->update([
                'current_status'   => 'RECEIVED',
                'quotation_locked' => true,
            ]);

            DB::table('quotation_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'quotation_id' => $quotation->quotation_id,
                'status_tag'   => 'ACCEPTED',
                'action_by'    => 'BUYER',
                'remarks'      => $request->remarks,
                'created_at'   => now(),
            ]);

            DB::table('purchase_order_lifecycles')->insert([
                'lifecycle_id'      => Str::uuid(),
                'purchase_order_id' => $purchaseOrder->purchase_order_id,
                'status_tag'        => 'DRAFT',
                'action_by'         => 'BUYER',
                'remarks'           => 'Created from quotation acceptance',
                'created_at'        => now(),
            ]);

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => 'Quotation accepted successfully',
                'quotation_id' => $quotation->quotation_id,
                'current_status' => 'ACCEPTED',
                'purchase_order_id' => $purchaseOrder->purchase_order_id
            ]);
        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Reject Quotation
    public function rejectQuotation(Request $request)
    {
        $request->validate([
            'quotation_id'       => 'required|uuid|exists:quotations,quotation_id',
            'buyer_business_id'  => 'required|uuid|exists:business_profiles,business_id',
            'remarks'            => 'nullable|string'
        ]);

        DB::beginTransaction();

        try {

            $quotation = Quotation::where('quotation_id', $request->quotation_id)->first();

            if (!$quotation) {
                return response()->json([
                    'status' => false,
                    'message' => 'Quotation not found'
                ], 404);
            }

            if ($quotation->quotation_locked) {
                return response()->json([
                    'status' => false,
                    'message' => 'Quotation already locked'
                ], 400);
            }

            if ($quotation->current_status !== 'SENT') {
                return response()->json([
                    'status' => false,
                    'message' => 'Only SENT quotation can be rejected'
                ], 400);
            }

            $quotation->update([
                'current_status'   => 'REJECTED',
                'quotation_locked' => true,
            ]);

            DB::table('quotation_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'quotation_id' => $quotation->quotation_id,
                'status_tag'   => 'REJECTED',
                'action_by'    => 'BUYER',
                'remarks'      => $request->remarks,
                'created_at'   => now(),
            ]);

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => 'Quotation rejected successfully',
                'quotation_id' => $quotation->quotation_id,
                'current_status' => 'REJECTED'
            ]);
        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    public function revertToDraft(Request $request)
    {
        $request->validate([
            'quotation_id' => 'required|uuid|exists:quotations,quotation_id',
            'business_id'  => 'required|uuid|exists:business_profiles,business_id',
        ]);

        DB::beginTransaction();

        try {

            $quotation = Quotation::where('quotation_id', $request->quotation_id)
                ->where('business_id', $request->business_id)
                ->first();

            if (!$quotation) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Quotation not found or unauthorized'
                ], 404);
            }

            // 🔒 Optional safety: only allow revert if in negotiation
            if (!in_array($quotation->current_status, ['NEGOTIATION', 'SENT', 'PUBLISHED'])) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Quotation cannot be reverted from current state'
                ], 400);
            }

            //  Update status
            $quotation->update([
                'current_status'   => 'DRAFT',
                'quotation_locked' => 0
            ]);

            //  Lifecycle entry
            DB::table('quotation_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'quotation_id' => $quotation->quotation_id,
                'status_tag'   => 'DRAFT',
                'action_by'    => 'SELLER',
                'remarks'      => 'Reverted for negotiation edit',
                'created_at'   => now(),
            ]);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Quotation reverted to draft for editing',
                'current_status' => 'DRAFT'
            ]);
        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'status' => 'error',
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
