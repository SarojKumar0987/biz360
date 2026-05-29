<?php

namespace App\Http\Controllers\Api\CommonDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\PurchaseInvoice;
use App\Models\BusinessProfile;
use App\Models\Inventory;
use App\Models\PurchaseInvoiceItem;
use App\Models\PurchaseInvoiceLifecycle;
use Illuminate\Support\Facades\DB;
use App\Http\Traits\AuthenticatesBusiness;
use App\Helpers\Validation\PurchaseInvoiceValidator;
use App\Helpers\Response\HttpStatus;

class PurchaseInvoiceController extends Controller
{
    use AuthenticatesBusiness;

    public function store(Request $request)
    {
        try {
            // 1. Get authenticated business
            $business = $this->AuthenticatedBusinessdata($request);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // 2. Merge business_id for validation
            $request->merge(['business_id' => $business->business_id]);

            // 3. Validate request
            $validator = PurchaseInvoiceValidator::create($request);
            if ($validator->fails()) {
                return HttpStatus::unprocessableEntity(
                    'Validation failed',
                    $validator->errors()->toArray()
                );
            }

            $buyerInfo = [
                'business_id'   => $business->business_id,
                'business_name' => $business->business_name,
                'gst_number'    => $business->gstin,
                'address'       => $business->primary_address,
                'phone'         => $business->bank_linked_mobile,
                'email'         => $business->primary_email,
            ];

            $data = [
                'purchase_invoice_number' => $request->purchase_invoice_number,
                'buyer_business_id'       => $business->business_id,
                'source_platform'         => $request->source_platform ?? "MANUAL",
                'invoice_date'            => $request->invoice_date,
                'due_date'                => $request->due_date,
                'credit_period_days'      => $request->credit_period_days,
                'seller_info'             => $request->seller_info,
                'buyer_info'              => $buyerInfo,
                'subtotal'                => $request->subtotal ?? 0,
                'tax_amount'              => $request->tax_amount ?? 0,
                'total_amount'            => $request->total_amount ?? 0,
                'paid_amount'             => $request->paid_amount ?? 0,
                'payment_status'          => $request->payment_status ?? "UNPAID",
                'current_status'          => $request->current_status ?? 'DRAFT',
                'rejection_reason'        => $request->rejection_reason,
                'internal_note'           => $request->internal_note,
                'received_at'             => now(),
            ];

            // UPDATE case
            if ($request->filled('purchase_invoice_id')) {
                $invoice = PurchaseInvoice::where('purchase_invoice_id', $request->purchase_invoice_id)
                    ->where('buyer_business_id', $business->business_id)
                    ->first();

                if (!$invoice) {
                    DB::rollBack();
                    return HttpStatus::notFound('Purchase invoice not found for this business');
                }

                $invoice->update($data);

                DB::table('purchase_invoice_lifecycle')->insert([
                    'purchase_invoice_id' => $invoice->purchase_invoice_id,
                    'status_tag'          => $invoice->current_status,
                    'action_by'           => 'BUYER',
                    'remarks'             => 'Invoice updated',
                    'metadata'            => json_encode([
                        'invoice_number' => $invoice->purchase_invoice_number,
                        'total_amount'   => $invoice->total_amount,
                    ]),
                    'created_at'          => now(),
                ]);
                return HttpStatus::success('Purchase invoice updated successfully', $invoice->toArray());
            }

            // CREATE case
            $invoice = PurchaseInvoice::create($data);

            DB::table('purchase_invoice_lifecycle')->insert([
                'purchase_invoice_id' => $invoice->purchase_invoice_id,
                'status_tag'          => $invoice->current_status,
                'action_by'           => 'BUYER',
                'remarks'             => 'Invoice created',
                'metadata'            => json_encode([
                    'invoice_number' => $invoice->purchase_invoice_number,
                    'total_amount'   => $invoice->total_amount,
                ]),
                'created_at'          => now(),
            ]);

            return HttpStatus::created('Purchase invoice created successfully', $invoice->toArray());
        } catch (\Throwable $e) {
            return HttpStatus::serverError($e);
        }
    }

    public function getPurchaseInvoiceLifecycle(Request $request, $invoiceId)
    {
        try {

            $business = $this->AuthenticatedBusinessdata($request);

            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // ✅ Check invoice belongs to that business
            $invoice = PurchaseInvoice::where('purchase_invoice_id', $invoiceId)
                ->where('buyer_business_id', $business->business_id)
                ->first();

            if (!$invoice) {
                return response()->json([
                    'status' => false,
                    'message' => 'Purchase invoice not found'
                ], 404);
            }

            // ✅ Fetch lifecycle
            $lifecycle = PurchaseInvoiceLifecycle::where('purchase_invoice_id', $invoiceId)
                ->orderBy('created_at', 'asc')
                ->get();

            if ($lifecycle->isEmpty()) {
                return response()->json([
                    'status' => false,
                    'message' => 'No lifecycle found for this purchase invoice'
                ], 404);
            }

            return response()->json([
                'status' => true,
                'message' => 'Purchase invoice lifecycle fetched successfully',
                'data' => [
                    'purchase_invoice_id' => $invoiceId,
                    'business_id' => $business->business_id,
                    'lifecycle' => $lifecycle
                ]
            ], 200);
        } catch (\Exception $e) {

            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getById(Request $request, $id)
    {
        // ✅ get business via trait
        $business = $this->AuthenticatedBusinessdata($request);

        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $invoice = PurchaseInvoice::where('purchase_invoice_id', $id)
            ->where('buyer_business_id', $business->business_id)
            ->with([
                'items.inventory' => function ($query) use ($business) {
                    $query->where('business_id', $business->business_id);
                }
            ])
            ->first();

        if (!$invoice) {
            return response()->json([
                'status' => false,
                'message' => 'Purchase invoice not found'
            ], 404);
        }

        return response()->json([
            'status' => true,
            'message' => 'Purchase invoice retrieved successfully',
            'data' => $invoice
        ], 200);
    }



    public function storeItems(Request $request)
    {
        $validator = PurchaseInvoiceValidator::StoreItems($request);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::beginTransaction();

        try {

            $business = $this->AuthenticatedBusinessdata($request);

            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }


            $invoice = PurchaseInvoice::where('purchase_invoice_id', $request->purchase_invoice_id)
                ->where('buyer_business_id', $business->business_id)
                ->first();

            if (!$invoice) {
                return response()->json([
                    'status' => false,
                    'message' => 'Invoice not found for this business'
                ], 404);
            }

            $businessId = $business->business_id;
            $item = $request->item;


            $inventory = Inventory::updateOrCreate(
                [
                    'business_id' => $businessId,
                    'item_name' => $item['item_name'],
                    'hsn_code' => $item['hsn_code'] ?? null
                ],
                [
                    'unit_price' => $item['unit_price'],
                    'sku_item' => $item['sku_item'] ?? null,
                    'igst_rate' => $item['igst_rate'] ?? null,
                    'cgst_rate' => $item['cgst_rate'] ?? null,
                    'sgst_rate' => $item['sgst_rate'] ?? null,
                    'unit_of_measure' => $item['unit_of_measure'] ?? null,
                    'created_by' => $business->id,
                    'updated_by' => $business->id,
                ]
            );


            if (!empty($item['purchase_invoice_item_id'])) {

                $savedItem = PurchaseInvoiceItem::where(
                    'purchase_invoice_item_id',
                    $item['purchase_invoice_item_id']
                )
                    ->where('purchase_invoice_id', $invoice->purchase_invoice_id)
                    ->first();

                if (!$savedItem) {
                    return response()->json([
                        'status' => false,
                        'message' => 'Item not found for this invoice'
                    ], 404);
                }

                $savedItem->update([
                    'inventory_id' => $inventory->inventory_id,
                    'item_name' => $item['item_name'],
                    'hsn_code' => $item['hsn_code'] ?? null,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'discount_type' => $item['discount_type'] ?? null,
                    'discount_amount' => $item['discount_amount'] ?? null,
                    'tax_type' => $item['tax_type'] ?? null,
                    'igst_amount' => $item['igst_amount'] ?? null,
                    'cgst_amount' => $item['cgst_amount'] ?? null,
                    'sgst_amount' => $item['sgst_amount'] ?? null,
                    'total_amount' => $item['total_amount']
                ]);
            } else {

                /*
            |--------------------------------------------------------------------------
            | CREATE ITEM
            |--------------------------------------------------------------------------
            */

                $savedItem = PurchaseInvoiceItem::create([
                    'purchase_invoice_id' => $invoice->purchase_invoice_id,
                    'inventory_id' => $inventory->inventory_id,
                    'item_name' => $item['item_name'],
                    'hsn_code' => $item['hsn_code'] ?? null,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'discount_type' => $item['discount_type'] ?? null,
                    'discount_amount' => $item['discount_amount'] ?? null,
                    'tax_type' => $item['tax_type'] ?? null,
                    'igst_amount' => $item['igst_amount'] ?? null,
                    'cgst_amount' => $item['cgst_amount'] ?? null,
                    'sgst_amount' => $item['sgst_amount'] ?? null,
                    'total_amount' => $item['total_amount'],
                    'created_at' => now()
                ]);
            }

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => !empty($item['purchase_invoice_item_id'])
                    ? 'Item updated successfully'
                    : 'Item created successfully',
                'data' => [
                    'item' => $savedItem,
                    'inventory' => $inventory
                ]
            ], 201);
        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'status' => false,
                'message' => 'Failed to store item',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getInvoiceItems(Request $request, $purchaseInvoiceId)
    {
        $business = $this->AuthenticatedBusinessdata($request);

        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $invoice = PurchaseInvoice::where('purchase_invoice_id', $purchaseInvoiceId)
            ->where('buyer_business_id', $business->business_id)
            ->first();

        if (!$invoice) {
            return response()->json([
                'status' => false,
                'message' => 'Purchase invoice not found or access denied'
            ], 404);
        }
        $items = PurchaseInvoiceItem::with(['inventory' => function ($q) use ($business) {
            $q->where('business_id', $business->business_id);
        }])
            ->where('purchase_invoice_id', $purchaseInvoiceId)
            ->whereHas('inventory', function ($q) use ($business) {
                $q->where('business_id', $business->business_id);
            })
            ->orderBy('created_at', 'desc')
            ->get();

        $response = $items->map(function ($item) {

            return [
                'purchase_invoice_item_id' => $item->purchase_invoice_item_id,
                'purchase_invoice_id'      => $item->purchase_invoice_id,
                'inventory_id'             => $item->inventory_id,
                'item_name'                => $item->item_name,
                'hsn_code'                 => $item->hsn_code,
                'quantity'                 => $item->quantity,
                'unit_price'               => $item->unit_price,
                'discount_type'            => $item->discount_type,
                'discount_amount'          => $item->discount_amount,
                'tax_type'                 => $item->tax_type,
                'igst_amount'              => $item->igst_amount,
                'cgst_amount'              => $item->cgst_amount,
                'sgst_amount'              => $item->sgst_amount,
                'total_amount'             => $item->total_amount,
                'created_at'               => $item->created_at,

                'inventory' => $item->inventory ? [
                    'inventory_id'    => $item->inventory->inventory_id,
                    'business_id'     => $item->inventory->business_id,
                    'item_name'       => $item->inventory->item_name,
                    'hsn_code'        => $item->inventory->hsn_code,
                    'unit_price'      => $item->inventory->unit_price,
                    'igst_rate'       => $item->inventory->igst_rate,
                    'cgst_rate'       => $item->inventory->cgst_rate,
                    'sgst_rate'       => $item->inventory->sgst_rate,
                    'unit_of_measure' => $item->inventory->unit_of_measure,
                    'sku_item'        => $item->inventory->sku_item,
                    'created_by'      => $item->inventory->created_by,
                    'updated_by'      => $item->inventory->updated_by,
                    'created_at'      => $item->inventory->created_at,
                    'updated_at'      => $item->inventory->updated_at,
                ] : null
            ];
        });

        return response()->json([
            'status'  => true,
            'message' => 'Items fetched successfully',
            'data'    => [
                'business_id' => $business->business_id,
                'purchase_invoice_id' => $purchaseInvoiceId,
                'total_items' => $response->count(),
                'items'       => $response
            ]
        ]);
    }



    public function getAllItems(Request $request)
    {
        $business = $this->AuthenticatedBusinessdata($request);

        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $items = PurchaseInvoiceItem::with(['inventory' => function ($q) use ($business) {
            $q->where('business_id', $business->business_id);
        }])
            ->whereHas('inventory', function ($q) use ($business) {
                $q->where('business_id', $business->business_id);
            })
            ->orderBy('created_at', 'desc')
            ->get();

        $response = $items->map(function ($item) {

            return [
                'item' => [
                    'purchase_invoice_item_id' => $item->purchase_invoice_item_id,
                    'purchase_invoice_id'      => $item->purchase_invoice_id,
                    'inventory_id'             => $item->inventory_id,
                    'item_name'                => $item->item_name,
                    'hsn_code'                 => $item->hsn_code,
                    'quantity'                 => $item->quantity,
                    'unit_price'               => $item->unit_price,
                    'discount_type'            => $item->discount_type,
                    'discount_amount'          => $item->discount_amount,
                    'tax_type'                 => $item->tax_type,
                    'igst_amount'              => $item->igst_amount,
                    'cgst_amount'              => $item->cgst_amount,
                    'sgst_amount'              => $item->sgst_amount,
                    'total_amount'             => $item->total_amount,
                    'created_at'               => $item->created_at,
                ],

                'inventory' => $item->inventory ? [
                    'inventory_id'    => $item->inventory->inventory_id,
                    'business_id'     => $item->inventory->business_id,
                    'item_name'       => $item->inventory->item_name,
                    'hsn_code'        => $item->inventory->hsn_code,
                    'unit_price'      => $item->inventory->unit_price,
                    'igst_rate'       => $item->inventory->igst_rate,
                    'cgst_rate'       => $item->inventory->cgst_rate,
                    'sgst_rate'       => $item->inventory->sgst_rate,
                    'unit_of_measure' => $item->inventory->unit_of_measure,
                    'sku_item'        => $item->inventory->sku_item,
                    'created_by'      => $item->inventory->created_by,
                    'updated_by'      => $item->inventory->updated_by,
                    'created_at'      => $item->inventory->created_at,
                    'updated_at'      => $item->inventory->updated_at,
                ] : null
            ];
        });

        return response()->json([
            'status'  => true,
            'message' => 'All items fetched successfully',
            'data'    => [
                'business_id' => $business->business_id,
                'total_items' => $response->count(),
                'items'       => $response
            ]
        ]);
    }

    public function updateItem(Request $request, $itemId)
    {
        $item = PurchaseInvoiceItem::findOrFail($itemId);

        $invoice = PurchaseInvoice::where(
            'purchase_invoice_id',
            $item->purchase_invoice_id
        )->first();

        if ($invoice->current_status !== 'DRAFT') {
            return response()->json([
                'status' => false,
                'message' => 'Items can be edited only in DRAFT invoices'
            ], 403);
        }
        $validator = PurchaseInvoiceValidator::updateItems($request);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $item->update([
            'quantity' => $request->quantity,
            'unit_price' => $request->unit_price,
            'discount_type' => $request->discount_type,
            'discount_amount' => $request->discount_amount,
            'tax_type' => $request->tax_type,
            'igst_amount' => $request->igst_amount,
            'cgst_amount' => $request->cgst_amount,
            'sgst_amount' => $request->sgst_amount,
            'total_amount' => $request->total_amount
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Item updated successfully'
        ]);
    }
    public function deleteInvoice(Request $request, $invoiceId)
    {
        $business = $this->AuthenticatedBusinessdata($request);

        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $invoice = PurchaseInvoice::where('purchase_invoice_id', $invoiceId)
            ->where('buyer_business_id', $business->business_id)
            ->first();
        if (!$invoice) {
            return response()->json([
                'status' => false,
                'message' => 'Invoice not found or access denied'
            ], 404);
        }

        if ($invoice->current_status !== 'DRAFT') {
            return response()->json([
                'status' => false,
                'message' => 'Only DRAFT invoices can be deleted'
            ], 403);
        }
        $invoice->delete();

        return response()->json([
            'status' => true,
            'message' => 'Invoice deleted successfully'
        ], 200);
    }

    public function deleteItem($itemId, Request $request)
    {
        $business = $this->AuthenticatedBusinessdata($request);

        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        $item = PurchaseInvoiceItem::find($itemId);

        if (!$item) {
            return response()->json([
                'status' => false,
                'message' => 'Item not found'
            ], 404);
        }

        $invoice = PurchaseInvoice::find($item->purchase_invoice_id);

        if (!$invoice) {
            return response()->json([
                'status' => false,
                'message' => 'Invoice not found'
            ], 404);
        }

        if ($invoice->buyer_business_id !== $business->business_id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // Draft only
        if ($invoice->current_status !== 'DRAFT') {
            return response()->json([
                'status' => false,
                'message' => 'Items can be deleted only in DRAFT invoices'
            ], 403);
        }

        try {
            $item->delete();

            return response()->json([
                'status' => true,
                'message' => 'Item deleted successfully'
            ]);
        } catch (\Exception $e) {

            return response()->json([
                'status' => false,
                'message' => 'Failed to delete item',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function draftById($purchase_invoice_id, Request $request)
    {
        $business = $this->AuthenticatedBusinessdata($request);

        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }
        $invoice = PurchaseInvoice::with([
            'items' => function ($q) {
                $q->orderBy('purchase_invoice_item_id', 'asc');
            }
        ])
            ->where('purchase_invoice_id', $purchase_invoice_id)
            ->where('current_status', 'DRAFT')
            ->where('buyer_business_id', $business->business_id)
            ->first();

        if (!$invoice) {
            return response()->json([
                'status'  => false,
                'message' => 'Draft invoice not found'
            ], 404);
        }

        return response()->json([
            'status' => true,
            'data' => [
                'purchase_invoice_id' => $invoice->purchase_invoice_id,
                'invoice_number'      => $invoice->purchase_invoice_num,
                'invoice_date'        => $invoice->invoice_date,
                'due_date'            => $invoice->due_date,
                'credit_period_days'  => $invoice->credit_period_days,

                'supplier' => $invoice->seller_info,

                'totals' => [
                    'subtotal'        => $invoice->subtotal,
                    'discount_amount' => $invoice->discount_amount,
                    'total_tax'       => $invoice->total_tax,
                    'grand_total'     => $invoice->grand_total
                ],

                'status' => $invoice->current_status,

                'items' => $invoice->items->map(function ($item) {
                    return [
                        'purchase_invoice_item_id' => $item->purchase_invoice_item_id,
                        'item_name'     => $item->item_name,
                        'hsn_code'      => $item->hsn_code,
                        'quantity'      => $item->quantity,
                        'unit_price'    => $item->unit_price,
                        'discount_type' => $item->discount_type,
                        'discount_amount' => $item->discount_amount,
                        'tax_type'      => $item->tax_type,
                        'igst_amount'   => $item->igst_amount,
                        'cgst_amount'   => $item->cgst_amount,
                        'sgst_amount'   => $item->sgst_amount,
                        'total_amount'  => $item->total_amount
                    ];
                })
            ]
        ]);
    }

    /**
     * List purchase invoices for authenticated business.
     */
    public function listing(Request $request)
    {
        // 1. Authenticate business
        $business = $this->AuthenticatedBusinessdata($request);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        // 2. Base query – my business is either buyer OR seller
        $query = PurchaseInvoice::query()
            ->where(function ($q) use ($business) {
                $q->where('buyer_business_id', $business->business_id);
            });

        // 4. Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('purchase_invoice_number', 'like', "%$search%")
                    ->orWhere('seller_info', 'like', "%$search%")
                    ->orWhere('buyer_info', 'like', "%$search%")
                    ->orWhere('source_platform', 'like', "%$search%")
                    ->orWhere('payment_status', 'like', "%$search%")
                    ->orWhere('current_status', 'like', "%$search%")
                    ->orWhere('total_amount', 'like', "%$search%")
                    ->orWhereDate('invoice_date', 'like', "%$search%")
                    ->orWhereDate('due_date', 'like', "%$search%");
            });
        }

        // 5. Filters
        if ($request->filled('source')) {
            $query->where('source_platform', $request->source);
        }
        if ($request->filled('invoice_status')) {
            $query->where('current_status', $request->invoice_status);
        }
        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }
        if ($request->filled('invoice_from') && $request->filled('invoice_to')) {
            $query->whereBetween('invoice_date', [$request->invoice_from, $request->invoice_to]);
        }
        if ($request->filled('due_from') && $request->filled('due_to')) {
            $query->whereBetween('due_date', [$request->due_from, $request->due_to]);
        }

        // 6. Summary (exclude cancelled)
        $summaryQuery = clone $query;
        $summary = $summaryQuery
            ->where('current_status', '!=', 'CANCELLED')
            ->selectRaw("
            COALESCE(SUM(total_amount), 0) as total_invoice_amount,
            COALESCE(SUM(paid_amount), 0) as total_paid_amount,
            COALESCE(SUM(total_amount - paid_amount), 0) as total_outstanding_amount
        ")
            ->first();

        // 7. Sorting & Pagination
        $sortBy = $request->input('sort_by', 'created_at');
        $sortDir = $request->input('sort_dir', 'desc');
        $perPage = (int) $request->input('per_page', 10);
        $perPage = max(1, min(200, $perPage));

        $invoices = $query->orderBy($sortBy, $sortDir)->paginate($perPage);

        // 8. Transform
        $data = $invoices->through(function ($invoice) {
            $hasAcceptanceStatus = $invoice->getConnection()
                ->getSchemaBuilder()
                ->hasColumn($invoice->getTable(), 'acceptance_status');

            return [
                "purchase_invoice_id"      => $invoice->purchase_invoice_id,
                "purchase_invoice_number"  => $invoice->purchase_invoice_number,
                "source_tag"               => match ($invoice->source_platform) {
                    'BHARAT_CONNECT' => 'Bharat Connect',
                    'BIZHUBINDIA'    => 'BizhubIndia',
                    default          => 'Manual'
                },
                "seller_info"              => $invoice->seller_info,
                "buyer_info"               => $invoice->buyer_info,
                "invoice_date"             => $invoice->invoice_date,
                "due_date"                 => $invoice->due_date,
                "total_amount"             => $invoice->total_amount,
                "paid_amount"              => $invoice->paid_amount,
                "seller_customer_id"       => $invoice->seller_customer_id,
                "credit_period_days"       => $invoice->credit_period_days,
                "linked_sales_invoice_id"  => $invoice->linked_sales_invoice_id,
                "acceptance_status"        => ($invoice->source_platform === 'MANUAL')
                    ? 'N/A'
                    : ($hasAcceptanceStatus ? $invoice->acceptance_status : 'NOT_APPLICABLE'),
                "payment_status"           => $invoice->payment_status,
                "invoice_status"           => $invoice->current_status,
                "created_on"               => $invoice->created_at->format('Y-m-d'),
                "actions"                  => $this->allowedActions($invoice)
            ];
        });

        return response()->json([
            "status" => true,
            "summary" => [
                "total_invoice_amount"     => (float) $summary->total_invoice_amount,
                "total_paid_amount"        => (float) $summary->total_paid_amount,
                "total_outstanding_amount" => (float) $summary->total_outstanding_amount,
            ],
            "pagination" => [
                "current_page"  => $invoices->currentPage(),
                "per_page"      => $invoices->perPage(),
                "total_records" => $invoices->total()
            ],
            "data" => $data
        ]);
    }


    private function allowedActions($invoice)
    {
        // MANUAL
        if ($invoice->source_platform === 'MANUAL') {
            return [
                "view" => true,
                "edit" => true,
                "delete" => true,
                "mark_as_paid" => true,
                "accept" => false,
                "reject" => false,
                "request_payment_link" => false
            ];
        }

        // SYSTEM INVOICES
        if ($invoice->acceptance_status === 'PENDING') {
            return [
                "view" => true,
                "download" => true,
                "accept" => true,
                "reject" => true
            ];
        }

        if ($invoice->acceptance_status === 'ACCEPTED') {
            return [
                "view" => true,
                "download" => true,
                "request_payment_link" => true
            ];
        }

        return [
            "view" => true,
            "download" => true
        ];
    }
    public function searchSuppliers(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthenticated'
            ], 401);
        }

        $query = PurchaseInvoice::query();

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('purchase_invoice_number', 'like', "%{$search}%")
                    ->orWhere('seller_info', 'like', "%{$search}%")
                    ->orWhere('buyer_info', 'like', "%{$search}%")
                    ->orWhere('source_platform', 'like', "%{$search}%")
                    ->orWhere('payment_status', 'like', "%{$search}%")
                    ->orWhere('current_status', 'like', "%{$search}%")
                    ->orWhere('total_amount', 'like', "%{$search}%")
                    ->orWhereDate('invoice_date', '=', $search)
                    ->orWhereDate('due_date', '=', $search);
            });
        }

        // Fetch only seller_info (limit 15)
        $sellerInfo = $query->orderBy('created_at', 'desc')
            ->limit(15)
            ->pluck('seller_info');

        return response()->json([
            'status' => true,
            'message' => 'Seller search results fetched successfully',
            'seller_info' => $sellerInfo
        ]);
    }
    public function draftList(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthenticated'
            ], 401);
        }

        $business = BusinessProfile::where('user_id', $user->user_id)->first();

        if (!$business) {
            return response()->json([
                'status' => false,
                'message' => 'Business profile not found'
            ], 404);
        }

        $perPage = $request->per_page ?? '';
        $search  = $request->search;

        $query = PurchaseInvoice::query()
            ->where('buyer_business_id', $business->business_id)
            ->where('current_status', 'DRAFT');

        if (!empty($search)) {

            $query->where(function ($q) use ($search) {

                $q->where('purchase_invoice_number', 'like', "%{$search}%")
                    ->orWhere('source_platform', 'like', "%{$search}%")
                    ->orWhere('payment_status', 'like', "%{$search}%")
                    ->orWhere('current_status', 'like', "%{$search}%")
                    ->orWhere('subtotal', 'like', "%{$search}%")
                    ->orWhere('tax_amount', 'like', "%{$search}%")
                    ->orWhere('total_amount', 'like', "%{$search}%")
                    ->orWhereDate('invoice_date', 'like', "%{$search}%")
                    ->orWhereDate('due_date', 'like', "%{$search}%")

                    ->orWhere('buyer_info->business_name', 'like', "%{$search}%")
                    ->orWhere('buyer_info->gst_number', 'like', "%{$search}%")
                    ->orWhere('seller_info->name', 'like', "%{$search}%")
                    ->orWhere('seller_info->gst_number', 'like', "%{$search}%");
            });
        }

        $drafts = $query
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);

        return response()->json([
            'status' => true,
            'message' => 'Draft purchase invoices',
            'data' => $drafts
        ], 200);
    }
}
