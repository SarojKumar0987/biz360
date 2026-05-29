<?php

namespace App\Services;

use App\Models\BusinessProfile;
use App\Models\InvoiceItem;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\PurchaseOrderLifecycle;
use App\Models\SalesInvoice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class PurchaseOrderRequestService
{
    /*
    |--------------------------------------------------------------------------
    | STORE / UPDATE PURCHASE ORDER
    |--------------------------------------------------------------------------
    */
    public function storePurchaseOrder(Request $request, $user)
    {
        $validator = Validator::make($request->all(), [
            'purchase_order_id'   => 'nullable|exists:purchase_orders,purchase_order_id',
            'seller_business_id'  => 'required|exists:business_profiles,business_id',
            'buyer_business_id'   => 'required|exists:business_profiles,business_id',
            'purchase_order_number' => 'required|string|max:50',
            'order_date'          => 'required|date',
            'quotation_id'        => 'nullable|exists:quotations,quotation_id',
            'place_of_supply'     => 'required|string|max:50',
            'payment_term_id'     => 'nullable|exists:payment_terms,payment_term_id',
            'internal_note'       => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return [
                'success' => false,
                'code' => 400,
                'message' => $validator->errors()->first()
            ];
        }

        return DB::transaction(function () use ($request, $user) {

            $buyer = BusinessProfile::where('business_id', $request->buyer_business_id)
                ->where('user_id', $user->user_id)
                ->first();

            if (!$buyer) {
                return [
                    'success' => false,
                    'code' => 404,
                    'message' => 'Buyer business not found'
                ];
            }

            $seller = BusinessProfile::where('business_id', $request->seller_business_id)->first();

            if (!$seller) {
                return [
                    'success' => false,
                    'code' => 404,
                    'message' => 'Seller business not found'
                ];
            }

            $sellerInfo = [
                'business_id' => $seller->business_id,
                'gstin'       => $seller->gstin,
                'email'       => $seller->email,
                'phone'       => $seller->mobile,
            ];

            $buyerInfo = [
                'business_id'   => $buyer->business_id,
                'business_name' => $buyer->business_name,
                'gstin'         => $buyer->gstin,
                'email'         => $buyer->email,
                'phone'         => $buyer->mobile,
            ];

            /*
            |--------------------------------------------------------------------------
            | UPDATE FLOW
            |--------------------------------------------------------------------------
            */
            if ($request->purchase_order_id) {

                $po = PurchaseOrder::where('purchase_order_id', $request->purchase_order_id)
                    ->where('seller_business_id', $request->seller_business_id)
                    ->first();

                if (!$po) {
                    return [
                        'success' => false,
                        'code' => 404,
                        'message' => 'Purchase order not found'
                    ];
                }

                if ($po->po_locked) {
                    return [
                        'success' => false,
                        'code' => 400,
                        'message' => 'Purchase order is locked'
                    ];
                }

                $po->update([
                    'purchase_order_number' => $request->purchase_order_number,
                    'quotation_id'          => $request->quotation_id,
                    'buyer_business_id'     => $request->buyer_business_id,
                    'order_date'            => $request->order_date,
                    'place_of_supply'       => $request->place_of_supply,
                    'seller_info'           => $sellerInfo,
                    'buyer_info'            => $buyerInfo,
                    'payment_term_id'       => $request->payment_term_id,
                    'internal_note'         => $request->internal_note,
                ]);

                $this->logLifecycle(
                    $po->purchase_order_id,
                    'UPDATED',
                    'BUYER',
                    $request->buyer_business_id,
                    'Purchase order updated'
                );

                return [
                    'success' => true,
                    'code' => 200,
                    'message' => 'Purchase order updated successfully',
                    'data' => $po
                ];
            }

            /*
            |--------------------------------------------------------------------------
            | CREATE FLOW
            |--------------------------------------------------------------------------
            */
            $po = PurchaseOrder::create([
                'purchase_order_id'     => Str::uuid(),
                'purchase_order_number' => $request->purchase_order_number,
                'quotation_id'          => $request->quotation_id,
                'buyer_business_id'     => $request->buyer_business_id,
                'seller_business_id'    => $request->seller_business_id,
                'order_date'            => $request->order_date,
                'place_of_supply'       => $request->place_of_supply,
                'seller_info'           => $sellerInfo,
                'buyer_info'            => $buyerInfo,
                'payment_term_id'       => $request->payment_term_id,
                'subtotal'              => 0,
                'tax_amount'            => 0,
                'total_amount'          => 0,
                'current_status'        => 'DRAFT',
                'po_locked'             => 0,
                'internal_note'         => $request->internal_note,
            ]);

            $this->logLifecycle(
                $po->purchase_order_id,
                'DRAFT',
                'BUYER',
                $request->buyer_business_id,
                'Purchase order draft created'
            );

            return [
                'success' => true,
                'code' => 201,
                'message' => 'Purchase order created successfully',
                'data' => $po
            ];
        });
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE PURCHASE ORDER ITEMS
    |--------------------------------------------------------------------------
    */
    public function updatePurchaseOrder(Request $request, $id)
    {
        return DB::transaction(function () use ($request, $id) {

            $po = PurchaseOrder::where('purchase_order_id', $id)->first();

            if (!$po) {
                return [
                    'success' => false,
                    'code' => 404,
                    'message' => 'Purchase order not found'
                ];
            }

            if ($po->po_locked) {
                return [
                    'success' => false,
                    'code' => 400,
                    'message' => 'PO locked'
                ];
            }

            $po->update($request->only([
                'order_date',
                'place_of_supply',
                'subtotal',
                'tax_amount',
                'total_amount'
            ]));

            PurchaseOrderItem::where('purchase_order_id', $id)->delete();

            foreach ($request->items as $item) {

                PurchaseOrderItem::create([
                    'purchase_order_item_id' => Str::uuid(),
                    'purchase_order_id'      => $id,
                    'inventory_id'           => $item['inventory_id'],
                    'quantity'               => $item['quantity'],
                    'unit_price'             => $item['unit_price'],
                    'total_amount'           => $item['total_amount'],
                ]);
            }

            return [
                'success' => true,
                'code' => 200,
                'message' => 'Purchase order updated successfully'
            ];
        });
    }

    /*
    |--------------------------------------------------------------------------
    | SAVE PURCHASE ORDER FOR BOTH PUBLISH AND SAVE DRAFT
    |--------------------------------------------------------------------------
    */
    public function savePurchaseOrder(Request $request, string $status = 'DRAFT')
    {

        /*
        |--------------------------------------------------------------------------
        | NORMALIZE ENUMS
        |--------------------------------------------------------------------------
        */
        if ($request->has('purchase_order_items')) {

            $items = array_map(function ($item) {

                if (isset($item['discount_type'])) {
                    $item['discount_type'] = strtoupper($item['discount_type']);
                }

                if (isset($item['tax_type'])) {
                    $item['tax_type'] = strtoupper($item['tax_type']);
                }

                return $item;
            }, $request->purchase_order_items);

            $request->merge([
                'purchase_order_items' => $items
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | VALIDATION
        |--------------------------------------------------------------------------
        */
        $validator = Validator::make($request->all(), [
            'purchase_order_id'     => 'nullable|exists:purchase_orders,purchase_order_id',
            'buyer_business_id'     => 'required|exists:business_profiles,business_id',
            'seller_business_id'    => 'required|exists:purchase_orders,seller_business_id',
            'purchase_order_number' => 'required|string|max:50',
            'quotation_id'          => 'nullable|exists:quotations,quotation_id',
            'order_date'            => 'required|date',
            'place_of_supply'       => 'required|string|max:100',
            'internal_note'         => 'nullable|string',
            'subtotal'              => 'required|numeric|min:0',
            'tax_amount'            => 'required|numeric|min:0',
            'total_amount'          => 'required|numeric|min:0',

            /*
            |--------------------------------------------------------------------------
            | BUYER / SELLER SNAPSHOT
            |--------------------------------------------------------------------------
            */
            'seller_info'                       => 'nullable|array',
            'buyer_info'                        => 'nullable|array',

            /*
            |--------------------------------------------------------------------------
            | PAYMENT TERMS
            |--------------------------------------------------------------------------
            */
            'payment_terms'                         => 'nullable|array',
            'payment_terms.payment_type'            => 'nullable|string',
            'payment_terms.payment_percentage'      => 'nullable|numeric',
            'payment_terms.payment_amount'          => 'nullable|numeric',
            'payment_terms.credit_days'             => 'nullable|integer',
            'payment_terms.due_date'                => 'nullable|date',
            'payment_terms.term_sequence'           => 'nullable|integer',
            'payment_terms.remarks'                 => 'nullable|string',

            /*
            |--------------------------------------------------------------------------
            | ITEMS
            |--------------------------------------------------------------------------
            */
            'purchase_order_items'                           => 'required|array|min:1',
            'purchase_order_items.*.inventory_id'            => 'required|exists:inventories,inventory_id',
            'purchase_order_items.*.quantity'                => 'required|numeric|min:1',
            'purchase_order_items.*.unit_price'              => 'required|numeric|min:0',
            'purchase_order_items.*.discount_type'           => 'nullable|in:AMOUNT,PERCENTAGE',
            'purchase_order_items.*.discount_amount'         => 'nullable|numeric|min:0',
            'purchase_order_items.*.tax_type'                => 'nullable|in:IGST,CGST_SGST',
            'purchase_order_items.*.igst_amount'             => 'nullable|numeric|min:0',
            'purchase_order_items.*.cgst_amount'             => 'nullable|numeric|min:0',
            'purchase_order_items.*.sgst_amount'             => 'nullable|numeric|min:0',
            'purchase_order_items.*.total_amount'            => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {

            return [
                'success' => false,
                'code'    => 422,
                'message' => $validator->errors()->first()
            ];
        }

        DB::beginTransaction();

        try {

            /*
            |--------------------------------------------------------------------------
            | CREATE / UPDATE FLOW
            |--------------------------------------------------------------------------
            */
            if ($request->purchase_order_id) {

                $po = PurchaseOrder::where(
                    'purchase_order_id',
                    $request->purchase_order_id
                )
                    ->lockForUpdate()
                    ->first();

                if (!$po) {

                    DB::rollBack();

                    return [
                        'success' => false,
                        'code'    => 404,
                        'message' => 'Purchase order not found'
                    ];
                }

                if ($po->po_locked) {

                    DB::rollBack();

                    return [
                        'success' => false,
                        'code'    => 400,
                        'message' => 'Purchase order is locked'
                    ];
                }
            } else {

                $po = new PurchaseOrder();

                $po->purchase_order_id = Str::uuid();
            }

            /*
|--------------------------------------------------------------------------
| PAYMENT TERM
|--------------------------------------------------------------------------
*/
            $paymentTermId = null;

            if (
                $request->has('payment_terms') &&
                !empty($request->payment_terms)
            ) {

                $pt = $request->payment_terms;

                /*
    |--------------------------------------------------------------------------
    | USE EXISTING PAYMENT TERM
    |--------------------------------------------------------------------------
    */
                if (!empty($pt['payment_term_id'])) {
                    $paymentTermId = $pt['payment_term_id'];
                }

                /*
    |--------------------------------------------------------------------------
    | CREATE NEW PAYMENT TERM
    |--------------------------------------------------------------------------
    */ else {

                    $paymentTermId = (string) Str::uuid();

                    DB::table('payment_terms')->insert([
                        'payment_term_id'    => $paymentTermId,
                        'business_id'        => $request->buyer_business_id,
                        'reference_id'       => $po->purchase_order_id,
                        'reference_type'     => 'PURCHASE_ORDER',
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
                }
            }

            /*
            |--------------------------------------------------------------------------
            | SAVE PURCHASE ORDER
            |--------------------------------------------------------------------------
            */
            $po->buyer_business_id = $request->buyer_business_id;
            $po->seller_business_id = $request->seller_business_id;
            $po->purchase_order_number = $request->purchase_order_number;
            $po->quotation_id = $request->quotation_id;
            $po->order_date = $request->order_date;
            $po->place_of_supply = $request->place_of_supply;
            $po->seller_info = $request->seller_info;
            $po->buyer_info  = $request->buyer_info;
            $po->payment_term_id = $paymentTermId;
            $po->subtotal = $request->subtotal;
            $po->tax_amount = $request->tax_amount;
            $po->total_amount = $request->total_amount;
            $po->internal_note = $request->internal_note;
            $po->current_status = $status;
            $po->po_locked = $status === 'PUBLISHED' ? 1 : 0;
            $po->save();

            /*
            |--------------------------------------------------------------------------
            | REMOVE OLD ITEMS
            |--------------------------------------------------------------------------
            */
            PurchaseOrderItem::where(
                'purchase_order_id',
                $po->purchase_order_id
            )->delete();

            /*
            |--------------------------------------------------------------------------
            | INSERT ITEMS
            |--------------------------------------------------------------------------
            */
            foreach ($request->purchase_order_items as $item) {

                PurchaseOrderItem::create([
                    'purchase_order_item_id' => Str::uuid(),
                    'purchase_order_id'      => $po->purchase_order_id,
                    'inventory_id'           => $item['inventory_id'],
                    'quantity'               => $item['quantity'],
                    'unit_price'             => $item['unit_price'],
                    'discount_type'          => $item['discount_type'] ?? null,
                    'discount_amount'        => $item['discount_amount'] ?? 0,
                    'tax_type'               => $item['tax_type'] ?? null,
                    'igst_amount'            => $item['igst_amount'] ?? 0,
                    'cgst_amount'            => $item['cgst_amount'] ?? 0,
                    'sgst_amount'            => $item['sgst_amount'] ?? 0,
                    'total_amount'           => $item['total_amount'],
                    'created_at'             => now(),
                    'updated_at'             => now(),
                ]);
            }

            /*
            |--------------------------------------------------------------------------
            | LIFECYCLE
            |--------------------------------------------------------------------------
            */
            $this->logLifecycle(
                $po->purchase_order_id,
                $status,
                'BUYER',
                $request->buyer_business_id,
                $status === 'PUBLISHED'
                    ? 'Purchase Order published'
                    : 'Purchase Order saved as draft'
            );

            DB::commit();

            return [
                'success' => true,
                'code' => $status === 'PUBLISHED' ? 200 : 201,
                'message' => $status === 'PUBLISHED'
                    ? 'Purchase Order published successfully'
                    : 'Purchase Order saved as draft',
                'data' => [
                    'purchase_order_id'     => $po->purchase_order_id,
                    'purchase_order_number' => $po->purchase_order_number,
                    'current_status'        => $po->current_status,
                    'po_locked'             => $po->po_locked,
                ]
            ];
        } catch (\Exception $e) {

            DB::rollBack();

            return [
                'success' => false,
                'code' => 500,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ];
        }
    }

    /*
    |--------------------------------------------------------------------------
    | REOPEN PURCHASE ORDER
    |--------------------------------------------------------------------------
    */
    public function reopenPurchaseOrder(Request $request, string $purchaseOrderId)
    {
        return DB::transaction(function () use ($request, $purchaseOrderId) {

            $po = PurchaseOrder::where('purchase_order_id', $purchaseOrderId)
                ->where('buyer_business_id', $request->business_id)
                ->lockForUpdate()
                ->first();

            if (!$po) {
                return [
                    'success' => false,
                    'code' => 404,
                    'message' => 'Purchase Order not found'
                ];
            }

            if ($po->current_status !== 'PUBLISHED') {
                return [
                    'success' => false,
                    'code' => 400,
                    'message' => 'Only published purchase order can be reopened'
                ];
            }

            $po->update([
                'current_status' => 'DRAFT',
                'po_locked' => 0
            ]);

            $this->logLifecycle(
                $purchaseOrderId,
                'REOPENED',
                'BUYER',
                $request->business_id,
                'Purchase Order reopened to draft'
            );

            return [
                'success' => true,
                'code' => 200,
                'message' => 'Purchase Order reopened successfully'
            ];
        });
    }

    /*
|--------------------------------------------------------------------------
| SEND PURCHASE ORDER TO SELLER
|--------------------------------------------------------------------------
*/
    public function sendToSeller(Request $request, string $purchaseOrderId)
    {
        DB::beginTransaction();

        try {

            /*
        |--------------------------------------------------------------------------
        | VALIDATION
        |--------------------------------------------------------------------------
        */
            $validator = Validator::make($request->all(), [
                'buyer_business_id' => 'required|exists:business_profiles,business_id',
            ]);

            if ($validator->fails()) {

                return [
                    'success' => false,
                    'code'    => 422,
                    'message' => $validator->errors()->first(),
                ];
            }

            /*
        |--------------------------------------------------------------------------
        | GET PURCHASE ORDER
        |--------------------------------------------------------------------------
        */
            $po = PurchaseOrder::with('items')
                ->where('purchase_order_id', $purchaseOrderId)
                ->lockForUpdate()
                ->first();

            if (!$po) {

                DB::rollBack();

                return [
                    'success' => false,
                    'code'    => 404,
                    'message' => 'Purchase Order not found',
                ];
            }

            /*
        |--------------------------------------------------------------------------
        | AUTHORIZATION CHECK
        |--------------------------------------------------------------------------
        */
            if ($po->buyer_business_id !== $request->buyer_business_id) {

                DB::rollBack();

                return [
                    'success' => false,
                    'code'    => 403,
                    'message' => 'You are not allowed to send this purchase order',
                ];
            }

            /*
        |--------------------------------------------------------------------------
        | STATUS VALIDATION
        |--------------------------------------------------------------------------
        */
            if ($po->current_status !== 'PUBLISHED') {

                DB::rollBack();

                return [
                    'success' => false,
                    'code'    => 400,
                    'message' => 'Only published purchase orders can be sent',
                ];
            }

            /*
        |--------------------------------------------------------------------------
        | ITEMS VALIDATION
        |--------------------------------------------------------------------------
        */
            if ($po->items->count() === 0) {

                DB::rollBack();

                return [
                    'success' => false,
                    'code'    => 400,
                    'message' => 'Purchase order items not found',
                ];
            }

            /*
        |--------------------------------------------------------------------------
        | SELLER VALIDATION
        |--------------------------------------------------------------------------
        */
            $seller = BusinessProfile::where(
                'business_id',
                $po->seller_business_id
            )->first();

            if (!$seller) {

                DB::rollBack();

                return [
                    'success' => false,
                    'code'    => 404,
                    'message' => 'Seller business not found',
                ];
            }

            /*
        |--------------------------------------------------------------------------
        | UPDATE STATUS
        |--------------------------------------------------------------------------
        */
            $po->update([
                'current_status' => 'SENT_TO_SELLER',
                'po_locked' => 1
            ]);
            /*
        |--------------------------------------------------------------------------
        | LIFECYCLE
        |--------------------------------------------------------------------------
        */
            $this->logLifecycle(
                $po->purchase_order_id,
                'SENT_TO_SELLER',
                'BUYER',
                $request->buyer_business_id,
                'Purchase Order sent to seller'
            );

            /* OPTIONAL NOTIFICATION  */
            /*
        Notification::create([
            ...
        ]);
        */

            DB::commit();

            return [
                'success' => true,
                'code'    => 200,
                'message' => 'Purchase Order sent successfully',
                'data'    => [
                    'purchase_order_id' => $po->purchase_order_id,
                    'current_status'    => $po->current_status,
                ]
            ];
        } catch (\Exception $e) {

            DB::rollBack();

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
