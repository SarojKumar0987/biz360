<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use App\Services\PurchaseOrderRequestService;
use App\Services\PreorderRequestService;
use Illuminate\Http\Request;

class PurchaseOrderRequestController extends Controller
{
    protected PurchaseOrderRequestService $purchaseOrderService;
    protected PreorderRequestService $preorderService;

    public function __construct(
        PurchaseOrderRequestService $purchaseOrderService,
        PreorderRequestService $preorderService
    ) {
        $this->purchaseOrderService = $purchaseOrderService;
        $this->preorderService = $preorderService;
    }

    /*
    |--------------------------------------------------------------------------
    | STORE / UPDATE
    |--------------------------------------------------------------------------
    */
    public function storePurchaseOrder(Request $request)
    {
        try {

            $response = $this->purchaseOrderService
                ->storePurchaseOrder($request, $request->user());

            return response()->json([
                'success' => $response['success'],
                'message' => $response['message'],
                'data'    => $response['data'] ?? null
            ], $response['code']);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to store purchase order',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE ITEMS
    |--------------------------------------------------------------------------
    */
    public function update(Request $request, ?string $id)
    {
        try {

            $response = $this->purchaseOrderService
                ->updatePurchaseOrder($request, $id);

            return response()->json([
                'success' => $response['success'],
                'message' => $response['message']
            ], $response['code']);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to update purchase order',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | SAVE AS DRAFT
    |--------------------------------------------------------------------------
    */
    public function saveDraft(Request $request)
    {
        try {

            $response = $this->purchaseOrderService
                ->savePurchaseOrder($request, 'DRAFT');

            return response()->json($response, $response['code']);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to save draft',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | PUBLISH PURCHASE ORDER
    |--------------------------------------------------------------------------
    */
    public function publishPurchaseOrder(Request $request)
    {
        try {
            $response = $this->purchaseOrderService
                ->savePurchaseOrder($request, 'PUBLISHED');

            return response()->json($response, $response['code']);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to publish purchase order',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | REOPEN
    |--------------------------------------------------------------------------
    */
    public function reopen(Request $request, string $purchaseOrderId)
    {
        try {

            $response = $this->purchaseOrderService
                ->reopenPurchaseOrder($request, $purchaseOrderId);

            return response()->json([
                'success' => $response['success'],
                'message' => $response['message']
            ], $response['code']);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to reopen purchase order',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | SEND TO SELLER
    |--------------------------------------------------------------------------
    */
    public function sendPurchaseOrder(Request $request, string $id)
    {
        try {

            $response = $this->purchaseOrderService
                ->sendToSeller($request, $id);

            return response()->json([
                'success' => $response['success'],
                'message' => $response['message'],
                'data'    => $response['data'] ?? null,
            ], $response['code']);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to send purchase order',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | PREORDER LIST
    |--------------------------------------------------------------------------
    */
    public function preorderListing(Request $request, string $sellerBusinessId)
    {
        try {

            $response = $this->preorderService
                ->preorderList($request, $sellerBusinessId);

            return response()->json([
                'success'    => $response['success'],
                'message'    => $response['message'],
                'data'       => $response['data'] ?? [],
                'pagination' => $response['pagination'] ?? null,
            ], $response['code']);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch preorder list',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | ACCEPT
    |--------------------------------------------------------------------------
    */
    public function acceptPreOrder(Request $request, ?string $preOrderId)
    {
        try {

            $response = $this->preorderService
                ->acceptOrder($request, $preOrderId);

            return response()->json([
                'success' => $response['success'],
                'message' => $response['message']
            ], $response['code']);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to accept purchase order',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /*
|--------------------------------------------------------------------------
| REJECT PRE ORDER
|--------------------------------------------------------------------------
*/
    public function rejectPreOrder(Request $request, ?string $preOrderId)
    {
        try {

            $response = $this->preorderService
                ->rejectOrder($request, $preOrderId);

            return response()->json([
                'success' => $response['success'],
                'message' => $response['message']
            ], $response['code']);
        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Failed to reject purchase order',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | CONVERT TO INVOICE
    |--------------------------------------------------------------------------
    */
    public function convertToSalesInvoice(Request $request, ?string $preOrderId)
    {
        try {
            // Pass both the request and the renamed preOrderId to the service method
            $response = $this->preorderService->convertToInvoice($request, $preOrderId);

            return response()->json([
                'success' => $response['success'],
                'message' => $response['message'],
                'data'    => $response['data'] ?? null
            ], $response['code']);
        } catch (\Exception $e) {
            // Log the error here to debug issues without exposing them entirely to the frontend
            // \Log::error('PO Conversion Error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to convert purchase order to invoice',
                'error'   => $e->getMessage()
            ], 500);
        }
    }
}
