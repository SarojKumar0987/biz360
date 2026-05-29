<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;
use App\Models\SalesInvoice;
use App\Models\PurchaseInvoice;
use App\Models\PaymentRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;
use App\Models\BusinessProfile;
use App\Models\InvoicePayment;
use App\Helpers\Response\HttpStatus;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\ValidationException;



class ManualPaymentController extends Controller
{

public function createRequest(Request $request)
{
    $request->validate([
        'request_id'     => 'nullable|exists:payment_requests,request_id',
        'invoice_id'     => 'required|exists:sales_invoices,invoice_id',
        'request_mode'   => 'required|in:Full,Partial',
        'request_amount' => 'required|numeric|min:1',
        'next_due_date'  => 'nullable|date',
        'upi_id'         => 'nullable|string',
        'remarks'        => 'nullable|string',
        'bank_details'   => 'nullable|array',
        'due_amount'     => 'nullable|numeric|min:0',
    ]);

    DB::beginTransaction();

    try {

        $invoice = SalesInvoice::where('invoice_id', $request->invoice_id)->firstOrFail();

        $purchaseInvoice = PurchaseInvoice::where('linked_sales_invoice_id', $invoice->invoice_id)->first();

        if (!$purchaseInvoice) {
            return response()->json([
                'status'  => false,
                'message' => 'Purchase invoice not found'
            ], 404);
        }

        $sellerBusinessId = $invoice->business_id;
        $buyerBusinessId  = $purchaseInvoice->buyer_business_id;
        $paymentStatus    = $invoice->payment_status;

        if ($paymentStatus === 'PAID') {
            return response()->json([
                'status'  => false,
                'message' => 'Invoice already fully paid'
            ], 422);
        }

        $existingRequest = PaymentRequest::where('invoice_id', $invoice->invoice_id)
            ->latest()
            ->first();

        if (
            $paymentStatus === 'UNPAID' &&
            $existingRequest &&
            $existingRequest->request_status !== 'REJECTED' &&
            !$request->request_id && $existingRequest->request_status !== 'CANCELLED'


        ) {
            return response()->json([
                'status'  => false,
                'message' => 'Payment request already sent. You can only update the existing request.'
            ], 422);
        }

        if ($paymentStatus === 'PARTIAL_PAID') {
            if ($request->request_id) {
                $existingRequest = PaymentRequest::where('request_id', $request->request_id)->first();
                if (!$existingRequest) {
                    return response()->json([
                        'status'  => false,
                        'message' => 'Payment request not found'
                    ], 404);
                }
            }
        }

        // ✅ Compute paid amount directly from invoice_payments table
        $paidAmount = InvoicePayment::where('sales_invoice_id', $invoice->invoice_id)
            ->where('payment_status', 'SUCCESS')
            ->sum('amount');

        // ✅ Use due_amount if set and > 0, otherwise fall back to total_amount
        $baseAmount = ($invoice->due_amount && (float) $invoice->due_amount > 0)
            ? (float) $invoice->due_amount
            : (float) $invoice->total_amount;

        // ✅ Derived due amount = base amount - already paid
        $derivedDueAmount = $baseAmount - (float) $paidAmount;

        // ✅ Overpayment guard
        if ($derivedDueAmount < 0) {
            return response()->json([
                'status'  => false,
                'message' => 'Paid amount exceeds invoice due amount. Please contact support.'
            ], 422);
        }

        // ✅ Nothing left to pay guard
        if ($derivedDueAmount == 0) {
            return response()->json([
                'status'  => false,
                'message' => 'Invoice has no outstanding due amount'
            ], 422);
        }

        // ✅ Derive request_mode from remaining balance:
        // derivedDueAmount > 0  → Partial (balance still remains)
        // derivedDueAmount == 0 → Full    (nothing left — already caught above)
        $derivedRequestMode = ($derivedDueAmount > 0) ? 'Partial' : 'Full';

        // // ✅ Frontend mode must match server-derived mode
        // if ($derivedRequestMode !== $request->request_mode) {
        //     return response()->json([
        //         'status'  => false,
        //         'message' => $derivedRequestMode === 'Full'
        //             ? "Invoice is fully due. Request mode must be Full."
        //             : "Invoice has outstanding balance of {$derivedDueAmount}. Request mode must be Partial.",
        //     ], 422);
        // }

        // ✅ Validate request_amount based on mode
        if ($request->request_mode === 'Full') {
            // if ((float) $request->request_amount !== $derivedDueAmount) {
            //     return response()->json([
            //         'status'  => false,
            //         'message' => "Full payment amount must match outstanding due amount: {$derivedDueAmount}"
            //     ], 422);
            // }
        // } else {
        //     if ((float) $request->request_amount >= $derivedDueAmount) {
        //         return response()->json([
        //             'status'  => false,
        //             'message' => "Partial payment amount must be less than outstanding due amount: {$derivedDueAmount}"
        //         ], 422);
        //     }
        }

        $data = [
            'invoice_id'         => $invoice->invoice_id,
            'seller_business_id' => $sellerBusinessId,
            'buyer_business_id'  => $buyerBusinessId,
            'request_type'       => 'manual',
            'due_amount'         => $derivedDueAmount,
            'request_mode'       => $derivedRequestMode,
            'request_amount'     => $request->request_amount,
            'next_due_date'      => $request->next_due_date,
            'bank_details'       => $request->bank_details ? json_encode($request->bank_details) : null,
            'upi_id'             => $request->upi_id,
            'remarks'            => $request->remarks,
        ];

        if ($request->request_id) {

            $paymentRequest = PaymentRequest::findOrFail($request->request_id);
            $paymentRequest->update($data);

            DB::table('purchase_invoice_lifecycle')->insert([
                'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
                'status_tag'          => 'PAYMENT_REQUESTED_UPDATED',
                'action_by'           => 'SYSTEM',
                'remarks'             => "Payment request updated for amount {$request->request_amount}",
                'metadata'            => json_encode([
                    'linked_sales_invoice_id' => $invoice->invoice_id,
                    'invoice_number'          => $invoice->invoice_number,
                ]),
                'created_at'          => now(),
            ]);

            DB::table('sales_invoice_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'invoice_id'   => $invoice->invoice_id,
                'status_tag'   => 'PAYMENT_REQUESTED_UPDATED',
                'action_by_id' => 'SYSTEM',
                'remarks'      => "Manual payment request updated for amount {$request->request_amount}",
                'metadata'     => json_encode(['channel' => 'IN_APP']),
                'created_at'   => now(),
            ]);

            $message = "Payment request updated successfully";

        } else {

            $paymentRequest = PaymentRequest::create($data);

            $invoice->update([
                'current_status' => 'PAYMENT_REQUESTED',
                'invoice_locked' => true,
            ]);

            $purchaseInvoice->update([
                'current_status' => 'PAYMENT_REQUESTED',
                'invoice_locked' => true,
            ]);

            DB::table('purchase_invoice_lifecycle')->insert([
                'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
                'status_tag'          => 'PAYMENT_REQUESTED',
                'action_by'           => 'SYSTEM',
                'remarks'             => "Payment requested for amount {$request->request_amount}",
                'metadata'            => json_encode([
                    'linked_sales_invoice_id' => $invoice->invoice_id,
                    'invoice_number'          => $invoice->invoice_number,
                ]),
                'created_at'          => now(),
            ]);

            DB::table('sales_invoice_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'invoice_id'   => $invoice->invoice_id,
                'status_tag'   => 'PAYMENT_REQUESTED',
                'action_by_id' => 'SYSTEM',
                'remarks'      => "Manual payment requested for amount {$request->request_amount}",
                'metadata'     => json_encode(['channel' => 'IN_APP']),
                'created_at'   => now(),
            ]);

            $message = "Payment request created successfully";
        }

        Notification::create([
            'business_id'  => $buyerBusinessId,
            'event_type'   => 'payment_request',
            'entity_id'    => $paymentRequest->request_id,
            'entity_type'  => 'SALES_INVOICE',
            'title'        => $request->request_id
                                ? 'Payment Request Updated'
                                : 'New Manual Payment Request',
            'channel'      => 'IN_APP',
            'icon'         => 'bell',
            'description'  => "Payment request of amount {$request->request_amount} for invoice {$invoice->invoice_number}",
            'triggered_at' => now(),
        ]);

        DB::commit();

        return response()->json([
            'status'  => true,
            'message' => $message,
            'data'    => $paymentRequest
        ]);

    } catch (\Exception $e) {

        DB::rollBack();

        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage()
        ], 500);
    }
}

    public function getPaymentRequests(Request $request)
    {
        $request->validate([
            'business_id' => 'required|exists:business_profiles,business_id'
        ]);

        try {

            $businessId = $request->business_id;

            $paymentRequests = PaymentRequest::where(function ($query) use ($businessId) {
                $query->where('seller_business_id', $businessId)
                    ->orWhere('buyer_business_id', $businessId);
            })
                ->with([
                    'salesInvoice',
                    'purchaseInvoice',
                    'salesInvoice.businessProfile'
                ])
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'status' => true,
                'message' => 'Payment request list fetched successfully',
                'data' => $paymentRequests
            ]);
        } catch (\Exception $e) {

            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function rejectPaymentRequest(Request $request, $requestId)
    {
        $request->validate([
            'business_id' => 'required|exists:business_profiles,business_id',
            'remarks' => 'nullable|string'
        ]);

        DB::beginTransaction();

        try {

            $paymentRequest = PaymentRequest::where('request_id', $requestId)->firstOrFail();

            // if ($paymentRequest->buyer_business_id != $request->business_id) {
            //     return response()->json([
            //         'status' => false,
            //         'message' => 'Unauthorized action'
            //     ], 403);
            // }

            if ($paymentRequest->request_status == 'REJECTED') {
                return response()->json([
                    'status' => false,
                    'message' => 'Payment request already rejected'
                ], 422);
            }

            // get invoices
            $invoice = SalesInvoice::where('invoice_id', $paymentRequest->invoice_id)->first();

            $purchaseInvoice = PurchaseInvoice::where(
                'linked_sales_invoice_id',
                $paymentRequest->invoice_id
            )->first();

            // update request
            $paymentRequest->update([
                'request_status' => 'REJECTED',
                'remarks' => $request->remarks
            ]);
           $invoice->update([
            'current_status' => 'PAYMENT_REQUESTED_REJECTED',
        ]);

        $purchaseInvoice->update([
            'current_status' => 'PAYMENT_REQUESTED_REJECTED',
        ]);

            // purchase lifecycle entry
            if ($purchaseInvoice) {
                DB::table('purchase_invoice_lifecycle')->insert([
                    'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
                    'status_tag' => 'PAYMENT_REQUEST_REJECTED',
                    'action_by' => "SYSTEM",
                    'remarks' => $request->remarks ?? 'Payment request rejected by buyer',
                    'metadata' => json_encode([
                        'linked_sales_invoice_id' => $invoice->invoice_id,
                        'invoice_number' => $invoice->invoice_number
                    ]),
                    'created_at' => now(),
                ]);
            }

            // sales lifecycle entry
            if ($invoice) {
                DB::table('sales_invoice_lifecycles')->insert([
                    'lifecycle_id' => Str::uuid(),
                    'invoice_id' => $invoice->invoice_id,
                    'status_tag' => 'PAYMENT_REQUEST_REJECTED',
                    'action_by_id' => "SYSTEM",
                    'remarks' => $request->remarks ?? 'Buyer rejected payment request',
                    'metadata' => json_encode([
                        'channel' => 'IN_APP'
                    ]),
                    'created_at' => now(),
                ]);
            }
            Notification::create([
                'business_id' => $request->business_id,
                'event_type' => 'payment_request_rejected',
                'entity_id' => $paymentRequest->request_id,
                'entity_type'     => 'SALES_INVOICE',
                'title' => 'New Manual Payment Request',
                'channel' => 'IN_APP',
                'icon'            => $request->current_status === 'ACCEPTED' ? 'check-circle' : 'x-circle',
                'description' => "Buyer rejected payment request for invoice {$paymentRequest->invoice_id}",
                'triggered_at'    => now(),
            ]);


            DB::commit();

            return response()->json([
                'status' => true,
                'message' => 'Payment request rejected successfully'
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


public function recordManualPayment(Request $request)
{
    $request->validate([
        'business_id'           => 'required|exists:business_profiles,business_id',
        'request_id'            => 'required|exists:payment_requests,request_id',
        'amount'                => 'required|numeric|min:0.01',
        'payment_date'          => 'required|string',
        'transaction_reference' => 'nullable|string|max:100',
        'remarks'               => 'nullable|string',
        'seller_business_id'     => 'required|exists:business_profiles,business_id',
        'proof_type'            => 'nullable|in:IMAGE,PDF,LINK',
        'payment_proof'         => 'nullable|string',
        'proof_uploaded_by'     => 'nullable|in:BUYER,SELLER',
    ]);

    DB::beginTransaction();

    try {

        $paymentRequest = PaymentRequest::where('request_id', $request->request_id)->firstOrFail();

        // 2️⃣ Buyer Authorization
        if ($paymentRequest->buyer_business_id !== $request->business_id) {
            return response()->json([
                'status'  => false,
                'message' => 'Unauthorized action'
            ], 403);
        }

        // 3️⃣ Fetch Sales Invoice
        $salesInvoice = SalesInvoice::where('invoice_id', $paymentRequest->invoice_id)->first();

        // 4️⃣ Fetch Purchase Invoice
        $purchaseInvoice = PurchaseInvoice::where(
            'linked_sales_invoice_id',
            $paymentRequest->invoice_id
        )->first();

        // 5️⃣ Ensure only ONE invoice reference (important for constraint)
        $salesInvoiceId = $salesInvoice?->invoice_id ?? null;
        $purchaseInvoiceId = null;

        if (!$salesInvoiceId && $purchaseInvoice) {
            $purchaseInvoiceId = $purchaseInvoice->purchase_invoice_id;
        }

        // 6️⃣ Create Payment Record
        $paymentId = Str::uuid();

        DB::table('invoice_payments')->insert([
            'payment_id'            => $paymentId,
            'request_id'            => $paymentRequest->request_id,
            'sales_invoice_id'      => $salesInvoiceId,
            'purchase_invoice_id'   => $purchaseInvoiceId,
            'payer_business_id'     => $request->business_id,
            'payee_type'            => 'SELLER',
            'amount'                => $request->amount,
            'seller_business_id'     => $request->seller_business_id,
            'payment_mode'          => 'MANUAL',
            'payment_status'        => 'PENDING',
            'transaction_reference' => $request->transaction_reference,
            'payment_date'          => $request->payment_date,
            'proof_type'            => $request->proof_type,
            'payment_proof'         => $request->payment_proof,
            'proof_uploaded_by'     => $request->proof_uploaded_by ?? 'BUYER',
            'created_at'            => now(),
            'updated_at'            => now(),
        ]);


        // 9️⃣ Update Payment Request Status
        $paymentRequest->update([
            'request_status' => 'PAYMENT_SUBMITTED'
        ]);

        DB::commit();

        return response()->json([
            'status'  => true,
            'message' => 'Manual payment recorded successfully',
            'data' => [
                'payment_id'     => $paymentId,
                'amount'         => $request->amount,
                'payment_status' => 'PENDING'
            ]
        ], 201);

    } catch (\Exception $e) {

        DB::rollBack();

        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage()
        ], 500);
    }
}

public function listReceipts(Request $request)
{
    $request->validate([
        'business_id' => 'required|exists:business_profiles,business_id',
    ]);

    try {
        $businessId = $request->business_id;

        $receipts = DB::table('receipts')
            ->where(function ($query) use ($businessId) {
                $query->where('buyer_business_id', $businessId)
                      ->orWhere('seller_business_id', $businessId);
            })
            ->orderByDesc('created_at')
            ->paginate(15);

        return response()->json([
            'status'  => true,
            'message' => 'Receipts fetched successfully',
            'data'    => $receipts
        ]);

    } catch (\Exception $e) {

        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage()
        ], 500);
    }
}


// -------------------------------------------------------
// SINGLE RECEIPT DETAIL
// -------------------------------------------------------
public function getReceipt(Request $request, $receiptId)
{
    $request->validate([
        'business_id' => 'required|exists:business_profiles,business_id',
    ]);

    try {

        $businessId = $request->business_id;

        $receipt = DB::table('receipts as r')
            ->join('sales_invoices as si', 'si.invoice_id', '=', 'r.sales_invoice_id')
            ->join('invoice_payments as ip', 'ip.payment_id', '=', 'r.payment_id')
            ->leftJoin('business_profiles as buyer', 'buyer.business_id', '=', 'r.buyer_business_id')
            ->leftJoin('business_profiles as seller', 'seller.business_id', '=', 'r.seller_business_id')
            ->where('r.receipt_id', $receiptId)
            ->where(function ($query) use ($businessId) {
                $query->where('r.buyer_business_id', $businessId)
                      ->orWhere('r.seller_business_id', $businessId);
            })
            ->select([
                'r.receipt_id',
                'r.receipt_number',
                'r.sales_invoice_id',
                'si.invoice_number',
                'si.total_amount as invoice_amount',
                'r.buyer_business_id',
                'buyer.business_name as buyer_name',
                'r.seller_business_id',
                'seller.business_name as seller_name',
                'r.payment_id',
                'ip.amount as payment_amount',
                'ip.payment_mode',
                'ip.payment_status',
                'ip.transaction_reference',
                'ip.payment_date',
                'ip.proof_type',
                'ip.payment_proof',
                'ip.proof_uploaded_by',
                'r.receipt_amount',
                'r.receipt_date',
                'r.remarks',
                'r.sent_to_buyer',
                'r.created_at',
            ])
            ->first();

        if (!$receipt) {
            return response()->json([
                'status'  => false,
                'message' => 'Receipt not found or unauthorized'
            ], 404);
        }

        return response()->json([
            'status'  => true,
            'message' => 'Receipt fetched successfully',
            'data'    => $receipt
        ]);

    } catch (\Exception $e) {

        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage()
        ], 500);
    }
}


// -------------------------------------------------------
// PAYMENT LISTING
public function listPayments(Request $request)
{
    $request->validate([
        'business_id' => 'required|exists:business_profiles,business_id',
    ]);

    try {

        $businessId = $request->business_id;

        $payments = DB::table('invoice_payments as ip')

            ->leftJoin('sales_invoices as si', 'si.invoice_id', '=', 'ip.sales_invoice_id')

            ->leftJoin('purchase_invoices as pi', 'pi.purchase_invoice_id', '=', 'ip.purchase_invoice_id')

            ->leftJoin('receipts as r', 'r.payment_id', '=', 'ip.payment_id')

            ->leftJoin('business_profiles as payer', 'payer.business_id', '=', 'ip.payer_business_id')

            // ✅ NEW JOIN (seller)
            ->leftJoin('business_profiles as seller', 'seller.business_id', '=', 'ip.seller_business_id')

            // ✅ NEW JOIN (payment request)
            ->leftJoin('payment_requests as pr', 'pr.request_id', '=', 'ip.request_id')

            ->where(function ($query) use ($businessId) {

                $query->where('ip.payer_business_id', $businessId)

                      // seller side (sales invoice)
                      ->orWhere('si.business_id', $businessId)

                      // buyer side (purchase invoice)
                      ->orWhere('pi.buyer_business_id', $businessId)

                      // ✅ seller direct mapping
                      ->orWhere('ip.seller_business_id', $businessId);
            })

            ->select([
                'ip.payment_id',

                // ✅ NEW
                'ip.request_id',
                'pr.request_status',

                'ip.sales_invoice_id',
                'si.invoice_number as sales_invoice_number',

                'ip.purchase_invoice_id',
                'pi.purchase_invoice_number as purchase_invoice_number',

                'ip.payer_business_id',
                'payer.business_name as payer_name',

                // ✅ NEW
                'ip.seller_business_id',
                'seller.business_name as seller_name',

                'ip.payee_type',
                'ip.amount',
                'ip.payment_mode',
                'ip.payment_status',
                'ip.transaction_reference',
                'ip.payment_date',

                'ip.proof_type',
                'ip.proof_uploaded_by',

                'r.receipt_id',
                'r.receipt_number',

                'ip.created_at',
            ])

            ->orderByDesc('ip.created_at')
            ->paginate(15);

        return response()->json([
            'status'  => true,
            'message' => 'Payments fetched successfully',
            'data'    => $payments
        ]);

    } catch (\Exception $e) {

        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage()
        ], 500);
    }
}

// -------------------------------------------------------
// SINGLE PAYMENT DETAIL
// -------------------------------------------------------
public function getPayment(Request $request, $paymentId)
{
    $request->validate([
        'business_id' => 'required|exists:business_profiles,business_id',
    ]);

    try {

        $businessId = $request->business_id;

        $payment = DB::table('invoice_payments as ip')
            ->leftJoin('sales_invoices as si', 'si.invoice_id', '=', 'ip.sales_invoice_id')
            ->leftJoin('purchase_invoices as pi', 'pi.purchase_invoice_id', '=', 'ip.purchase_invoice_id')
            ->leftJoin('receipts as r', 'r.payment_id', '=', 'ip.payment_id')
            ->leftJoin('business_profiles as payer', 'payer.business_id', '=', 'ip.payer_business_id')
            ->where('ip.payment_id', $paymentId)
            ->where(function ($query) use ($businessId) {
                $query->where('ip.payer_business_id', $businessId)
                      ->orWhere('si.seller_business_id', $businessId)
                      ->orWhere('pi.business_id', $businessId);
            })
            ->select([
                'ip.payment_id',
                'ip.sales_invoice_id',
                'si.invoice_number as sales_invoice_number',
                'si.total_amount as invoice_total',
                'ip.purchase_invoice_id',
                'pi.invoice_number as purchase_invoice_number',
                'ip.payer_business_id',
                'payer.business_name as payer_name',
                'ip.payee_type',
                'ip.amount',
                'ip.payment_mode',
                'ip.payment_status',
                'ip.transaction_reference',
                'ip.payment_date',
                'ip.proof_type',
                'ip.payment_proof',
                'ip.proof_uploaded_by',
                'r.receipt_id',
                'r.receipt_number',
                'r.receipt_date',
                'r.sent_to_buyer',
                'ip.created_at',
                'ip.updated_at',
            ])
            ->first();

        if (!$payment) {
            return response()->json([
                'status'  => false,
                'message' => 'Payment not found or unauthorized'
            ], 404);
        }

        return response()->json([
            'status'  => true,
            'message' => 'Payment fetched successfully',
            'data'    => $payment
        ]);

    } catch (\Exception $e) {

        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage()
        ], 500);
    }
}
public function handlePaymentRequest(Request $request)
{
    $request->validate([
        'request_id'         => 'required|exists:payment_requests,request_id',
        'action'             => 'required|in:SUCCESS,REJECTED',
        'remarks'            => 'nullable|string',
        'seller_business_id' => 'required|exists:business_profiles,business_id',
        'payment_id'         => 'required|exists:invoice_payments,payment_id',
    ]);

    DB::beginTransaction();

    try {

        // 1️⃣ Get Payment Request
        $paymentRequest = PaymentRequest::where('request_id', $request->request_id)
            ->lockForUpdate()
            ->firstOrFail();

        // 🔒 Seller Authorization
        if ($paymentRequest->seller_business_id !== $request->seller_business_id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized seller'
            ], 403);
        }

        // Prevent double processing
        if ($paymentRequest->request_status !== 'PAYMENT_SUBMITTED') {
            return response()->json([
                'status' => false,
                'message' => 'Already processed'
            ], 422);
        }

        // 2️⃣ Get Payment
        $payment = DB::table('invoice_payments')
            ->where('payment_id', $request->payment_id)
            ->lockForUpdate()
            ->first();

        if (!$payment) {
            throw new \Exception('Payment not found');
        }

        // 3️⃣ Get Sales Invoice
        $salesInvoice = DB::table('sales_invoices')
            ->where('invoice_id', $paymentRequest->invoice_id)
            ->lockForUpdate()
            ->first();

        if (!$salesInvoice) {
            throw new \Exception('Sales invoice not found');
        }

        // 4️⃣ Get Purchase Invoice
        $purchaseInvoice = DB::table('purchase_invoices')
            ->where(function ($q) use ($payment, $salesInvoice) {
                $q->where('purchase_invoice_id', $payment->purchase_invoice_id)
                  ->orWhere('linked_sales_invoice_id', $salesInvoice->invoice_id);
            })
            ->first();

        $newStatus = $request->action === 'SUCCESS' ? 'SUCCESS' : 'PAYMENT_REJECTED';

        // ================= SUCCESS FLOW =================
        if ($request->action === 'SUCCESS') {

            // Update payment request
            $paymentRequest->update([
                'request_status' => $newStatus,
                'payment_status' => 'paid',
                'remarks'        => $request->remarks,
                'updated_at'     => now(),
            ]);

            // Update payment
            DB::table('invoice_payments')
                ->where('payment_id', $payment->payment_id)
                ->update([
                    'payment_status' => 'SUCCESS',
                    'updated_at'     => now()
                ]);

            // Calculate paid amount
            $newPaidAmount = $salesInvoice->paid_amount + $payment->amount;

            // Prevent overpayment
            if ($newPaidAmount > $salesInvoice->total_amount) {
                $newPaidAmount = $salesInvoice->total_amount;
            }

            // ✅ NEW LOGIC (CLOSED if due = 0)
            $dueAmount = $salesInvoice->total_amount - $newPaidAmount;

            if ($dueAmount <= 0) {
                $invoicePaymentStatus = 'PAID';
                $purchaseStatus = 'PAID';
                $current = 'CLOSED';
            } elseif ($newPaidAmount > 0) {
                $invoicePaymentStatus = 'PARTIAL';
                $purchaseStatus = 'PARTIALLY_PAID';
                $current = 'PARTIAL_PAID';
            } else {
                $invoicePaymentStatus = 'UNPAID';
                $purchaseStatus = 'UNPAID';
                $current = 'RETURNED';
            }

            // Update sales invoice
            DB::table('sales_invoices')
                ->where('invoice_id', $salesInvoice->invoice_id)
                ->update([
                    'paid_amount'    => $newPaidAmount,
                    'payment_status' => $invoicePaymentStatus,
                    'current_status' => $current, // ✅ UPDATED
                    'updated_at'     => now()
                ]);

            // Update purchase invoice
            if ($purchaseInvoice) {
                DB::table('purchase_invoices')
                    ->where('purchase_invoice_id', $purchaseInvoice->purchase_invoice_id)
                    ->update([
                        'paid_amount'    => $newPaidAmount,
                        'payment_status' => $purchaseStatus,
                        'current_status' => $current,
                    ]);
            }

            // Generate receipt number
            $receiptCount = DB::table('receipts')
                ->whereDate('created_at', today())
                ->count();

            $receiptNumber = 'RCP-' . now()->format('Ymd') . '-' . str_pad($receiptCount + 1, 4, '0', STR_PAD_LEFT);

            // Insert receipt
            DB::table('receipts')->insert([
                'receipt_id'         => Str::uuid(),
                'receipt_number'     => $receiptNumber,
                'sales_invoice_id'   => $salesInvoice->invoice_id,
                'payment_id'         => $payment->payment_id,
                'buyer_business_id'  => $paymentRequest->buyer_business_id,
                'seller_business_id' => $paymentRequest->seller_business_id,
                'receipt_amount'     => $payment->amount,
                'receipt_date'       => now(),
                'remarks'            => $request->remarks ?? 'Payment received successfully',
                'sent_to_buyer'      => 0,
                'created_at'         => now(),
            ]);

            // Sales lifecycle
            DB::table('sales_invoice_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'invoice_id'   => $salesInvoice->invoice_id,
                'status_tag'   => 'PAYMENT_SUCCESS',
                'action_by'    => 'SELLER',
                'action_by_id' => $request->seller_business_id,
                'remarks'      => $request->remarks ?? 'Payment accepted',
                'metadata'     => json_encode([
                    'payment_id' => $payment->payment_id,
                    'amount'     => $payment->amount
                ]),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // ================= REJECT FLOW =================
        if ($request->action === 'REJECTED') {

            $paymentRequest->update([
                'request_status' => $newStatus,
                'payment_status' => 'not_paid',
                'remarks'        => $request->remarks,
                'updated_at'     => now(),
            ]);

            DB::table('invoice_payments')
                ->where('payment_id', $payment->payment_id)
                ->update([
                    'payment_status' => 'REJECTED',
                    'updated_at'     => now()
                ]);

            DB::table('sales_invoice_lifecycles')->insert([
                'lifecycle_id' => Str::uuid(),
                'invoice_id'   => $salesInvoice->invoice_id,
                'status_tag'   => 'PAYMENT_REJECTED',
                'action_by'    => 'SELLER',
                'action_by_id' => $request->seller_business_id,
                'remarks'      => $request->remarks ?? 'Payment rejected',
                'metadata'     => json_encode([
                    'payment_id' => $payment->payment_id
                ]),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Purchase lifecycle
        if ($purchaseInvoice) {
            DB::table('purchase_invoice_lifecycle')->insert([
                'purchase_invoice_id' => $purchaseInvoice->purchase_invoice_id,
                'status_tag'          => $newStatus === 'SUCCESS'
                                        ? 'PAYMENT_SUCCESS'
                                        : 'PAYMENT_REJECTED',
                'action_by'           => 'BUYER',
                'remarks'             => $request->remarks,
                'metadata'            => json_encode([
                    'payment_id' => $payment->payment_id,
                    'amount'     => $payment->amount
                ]),
                'created_at'          => now(),
            ]);
        }

        DB::commit();

        return response()->json([
            'status'  => true,
            'message' => "Payment {$newStatus} successfully"
        ]);

    } catch (\Exception $e) {

        DB::rollBack();

        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage()
        ], 500);
    }
}
public function recordSellerPayment(Request $request)
{
    $request->validate([
        'invoice_id'   => 'required|exists:sales_invoices,invoice_id',
        'business_id'  => 'required|exists:business_profiles,business_id',
        'amount'       => 'required|numeric|min:1',
        'payment_mode' => 'required|in:DIGITAL,MANUAL',
        'remarks'      => 'nullable|string',
    ]);

    DB::beginTransaction();

    try {

        // 1️⃣ Get Sales Invoice
        $invoice = DB::table('sales_invoices')
            ->where('invoice_id', $request->invoice_id)
            ->lockForUpdate()
            ->first();

        if (!$invoice) {
            throw new \Exception('Invoice not found');
        }

        // 2️⃣ Remaining Amount
        $remaining = $invoice->total_amount - $invoice->paid_amount;

        if ($remaining <= 0) {
            return response()->json([
                'status' => false,
                'message' => 'Invoice already fully paid'
            ], 422);
        }

        // 3️⃣ Prevent Overpayment
        $finalAmount = min($request->amount, $remaining);
        $newPaid     = $invoice->paid_amount + $finalAmount;

        // ✅ NEW LOGIC (CLOSED if fully paid)
        $dueAmount = $invoice->total_amount - $newPaid;

        if ($dueAmount <= 0) {
            $salesStatus   = 'PAID';
            $currentStatus = 'CLOSED';
        } else {
            $salesStatus   = 'PARTIAL';
            $currentStatus = 'PARTIAL_PAID';
        }

        // 5️⃣ Create Payment
        $paymentId = Str::uuid();

        DB::table('invoice_payments')->insert([
            'payment_id'           => $paymentId,
            'sales_invoice_id'     => $invoice->invoice_id,
            'purchase_invoice_id'  => null,
            'payer_business_id'    => $request->business_id,
            'payee_type'           => 'SELLER',
            'amount'               => $finalAmount,
            'payment_mode'         => $request->payment_mode,
            'payment_status'       => 'SUCCESS',
            'transaction_reference'=> null,
            'payment_date'         => now(),
            'created_at'           => now(),
            'updated_at'           => now(),
        ]);

        // 6️⃣ Update Sales Invoice
        DB::table('sales_invoices')
            ->where('invoice_id', $invoice->invoice_id)
            ->update([
                'paid_amount'    => $newPaid,
                'payment_status' => $salesStatus,
                'current_status' => $currentStatus, // ✅ FIXED
                'updated_at'     => now()
            ]);

        // 7️⃣ Get Purchase Invoice
        $purchase = DB::table('purchase_invoices')
            ->where('linked_sales_invoice_id', $invoice->invoice_id)
            ->first();

        if ($purchase) {

            $purchasePaymentStatus = match ($salesStatus) {
                'PAID'    => 'PAID',
                'PARTIAL' => 'PARTIALLY_PAID',
                default   => 'UNPAID'
            };

            // ✅ CLOSED mapping
            $purchaseCurrentStatus = match (true) {
                $dueAmount <= 0 => 'CLOSED',
                $salesStatus === 'PARTIAL' => 'PARTIAL_PAID',
                default => 'RECEIVED'
            };

            DB::table('purchase_invoices')
                ->where('purchase_invoice_id', $purchase->purchase_invoice_id)
                ->update([
                    'paid_amount'    => $newPaid,
                    'payment_status' => $purchasePaymentStatus,
                    'current_status' => $purchaseCurrentStatus,
                    'updated_at'     => now()
                ]);
        }

        // 8️⃣ Generate Receipt
        $count = DB::table('receipts')
            ->whereDate('created_at', today())
            ->lockForUpdate()
            ->count();

        $receiptNumber = 'RCP-' . now()->format('Ymd') . '-' . str_pad($count + 1, 4, '0', STR_PAD_LEFT);

        DB::table('receipts')->insert([
            'receipt_id'         => Str::uuid(),
            'receipt_number'     => $receiptNumber,
            'sales_invoice_id'   => $invoice->invoice_id,
            'buyer_business_id'  => $purchase ? $purchase->buyer_business_id : null,
            'seller_business_id' => $invoice->business_id,
            'payment_id'         => $paymentId,
            'receipt_amount'     => $finalAmount,
            'receipt_date'       => now(),
            'remarks'            => $request->remarks ?? 'Payment recorded by seller',
            'created_at'         => now(),
        ]);

        // 9️⃣ Lifecycle Entry
        DB::table('sales_invoice_lifecycles')->insert([
            'lifecycle_id' => Str::uuid(),
            'invoice_id'   => $invoice->invoice_id,
            'status_tag'   => 'PAYMENT_RECORDED',
            'action_by'    => 'SELLER',
            'action_by_id' => $request->business_id,
            'remarks'      => $request->remarks ?? 'Seller recorded payment',
            'metadata'     => json_encode([
                'payment_id' => $paymentId,
                'amount'     => $finalAmount
            ]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::commit();

        return response()->json([
            'status' => true,
            'message' => 'Payment recorded successfully',
            'data' => [
                'payment_id'    => $paymentId,
                'receipt_number'=> $receiptNumber,
                'paid_amount'   => $newPaid,
                'payment_status'=> $salesStatus,
                'current_status'=> $currentStatus // ✅ added
            ]
        ]);

    } catch (\Exception $e) {

        DB::rollBack();

        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage()
        ], 500);
    }
}
public function cancelPaymentRequest(Request $request)
{
    $request->validate([
        'request_id'  => 'required|exists:payment_requests,request_id',
        'business_id' => 'required|exists:business_profiles,business_id',
        'invoice_id'  => 'required|exists:sales_invoices,invoice_id',
        'remarks'     => 'nullable|string',
    ]);

    try {
        // Fetch Payment Request
        $paymentRequest = PaymentRequest::where('request_id', $request->request_id)->first();

        if (!$paymentRequest) {
            return response()->json([
                'status' => false,
                'message' => 'Payment request not found'
            ], 404);
        }

        // Status check
        // if ($paymentRequest->request_status != 'REQUEST_PAYMENT') {
        //     return response()->json([
        //         'status' => false,
        //         'message' => 'Only submitted payment requests can be cancelled'
        //     ], 422);
        // }

        // Cancel Payment Request
        $paymentRequest->update([
            'request_status' => 'CANCELLED',
            'remarks'        => $request->remarks,
            'updated_at'     => now(),
        ]);

        // Update Sales Invoice
        $sales = SalesInvoice::where('invoice_id', $request->invoice_id)->first();
        if ($sales) {
            $sales->update([
                'current_status' => 'PAYMENT_REQUESTED_CANCELLED',
            ]);
        }

        // Update Purchase Invoice
        $purchase = PurchaseInvoice::where('linked_sales_invoice_id', $request->invoice_id)->first();
        if ($purchase) {
            $purchase->update([
                'current_status' => 'PAYMENT_REQUESTED_CANCELLED',
            ]);
        }

        $lifecycleData = [
            'lifecycle_id' => Str::uuid(),
            'invoice_id'   => $request->invoice_id,
            'status_tag'   => 'PAYMENT_REQUEST_CANCELLED',
            'action_by'    => 'SELLER',
            'remarks'      => $request->remarks ?? 'You cancelled the payment request',
            'metadata'     => json_encode([
                'channel' => 'IN_APP'
            ]),
            'created_at' => now(),
        ];
        DB::table('sales_invoice_lifecycles')->insert($lifecycleData);
        DB::table('purchase_invoice_lifecycle')->insert([
            'purchase_invoice_id' => $purchase?->purchase_invoice_id,
            'status_tag'          => 'PAYMENT_REQUEST_CANCELLED',
            'action_by'           => 'SYSTEM',
            'remarks'             => $request->remarks ?? 'SELLER cancelled the payment request',
            'metadata'            => json_encode([
                'channel' => 'IN_APP'
            ]),
            'created_at'          => now(),
        ]);

        // Notification
        Notification::create([
            'business_id'   => $request->business_id,
            'event_type'    => 'payment_request_cancelled',
            'entity_id'     => $paymentRequest->request_id,
            'entity_type'   => 'SALES_INVOICE',
            'title'         => 'Payment Request Cancelled',
            'channel'       => 'IN_APP',
            'icon'          => 'x-circle',
            'description'   => "Payment request for invoice {$request->invoice_id} has been cancelled",
            'triggered_at'  => now(),
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Payment request cancelled successfully'
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'status'  => false,
            'message' => 'Something went wrong',
            'error'   => $e->getMessage()
        ], 500);
    }
}
public function getbyidPaymentdetails(Request $request){
    $request->validate([
        'request_id' => 'required|exists:payment_requests,request_id',
        'business_id' => 'required|exists:business_profiles,business_id',
    ]);
    $paymentRequest = "select * from payment_requests where request_id= '".$request->request_id."' and (buyer_business_id = '".$request->business_id."' or seller_business_id = '".$request->business_id."')";
    $paymentDetails = DB::select($paymentRequest);
    if($paymentDetails){
        return response()->json([
            'status' => true,
            'data' => $paymentDetails
        ]);
    }else{
        return response()->json([
            'status' => false,
            'message' => 'Payment details not found'
        ], 404);
    }
}
}
