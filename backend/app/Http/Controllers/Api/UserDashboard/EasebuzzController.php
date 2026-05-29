<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use App\Models\PurchaseInvoice;
use App\Models\InvoicePayment;
use App\Models\Receipt;
use App\Models\SalesInvoice;
use App\Models\PaymentMethod;

class EasebuzzController extends Controller
{


 public function initiate(Request $request)
{
    $request->validate([
        'invoice_id' => 'required|uuid',
        'payer_business_id' => 'required|uuid',
        'payment_method_id' => 'required|uuid'
    ]);

    DB::beginTransaction();

    try {

        $invoice = PurchaseInvoice::where('purchase_invoice_id', $request->invoice_id)
            ->where('buyer_business_id', $request->payer_business_id)
            ->first();

        if (!$invoice) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid invoice or business'
            ]);
        }

        if (
            $invoice->current_status !== 'ACCEPTED' ||
            $invoice->source_platform !== 'BIZHUBINDIA' ||
            $invoice->payment_status === 'PAID'
        ) {
            return response()->json([
                'status' => false,
                'message' => 'Invoice not eligible for payment'
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Get Payment Method
        |--------------------------------------------------------------------------
        */

        $method = PaymentMethod::where('payment_method_id', $request->payment_method_id)
            ->where('is_active', true)
            ->first();

        if (!$method) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid payment method'
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Calculate Charges
        |--------------------------------------------------------------------------
        */

        $amount = $invoice->total_amount;

        $gatewayCharge = ($amount * $method->charge_percentage) / 100;

        $totalAmount = $amount + $gatewayCharge;

        /*
        |--------------------------------------------------------------------------
        | Create Payment Entry
        |--------------------------------------------------------------------------
        */

        $payment = InvoicePayment::create([
            'payment_id' => Str::uuid(),
            'purchase_invoice_id' => $invoice->purchase_invoice_id,
            'payer_business_id' => $request->payer_business_id,
            'payee_type' => 'SELLER',
            'amount' => $amount,
            'gateway_charge' => $gatewayCharge,
            'total_amount' => $totalAmount,
            'payment_mode' => $method->method_name,
            'payment_status' => 'PENDING',
            'payment_date' => now(),
        ]);

        /*
        |--------------------------------------------------------------------------
        | Easebuzz Config
        |--------------------------------------------------------------------------
        */

        $key  = config('services.easebuzz_upi.key');
        $salt = config('services.easebuzz_upi.salt');

        $txnid = $payment->payment_id;
        $amount = number_format($totalAmount, 2, '.', '');

        $productinfo = "Invoice Payment";
        $firstname = $invoice->buyer_info['name'] ?? 'Customer';
        $email = $invoice->buyer_info['email'] ?? 'test@test.com';
        $phone = $invoice->buyer_info['phone'] ?? '9999999999';

        $udf1 = $invoice->purchase_invoice_id;
        $udf2 = $udf3 = $udf4 = $udf5 = $udf6 = $udf7 = $udf8 = $udf9 = $udf10 = '';

        /*
        |--------------------------------------------------------------------------
        | Hash Generation
        |--------------------------------------------------------------------------
        */

        $hashString = $key . "|" . $txnid . "|" . $amount . "|" . $productinfo . "|" .
            $firstname . "|" . $email . "|" .
            $udf1 . "|" . $udf2 . "|" . $udf3 . "|" . $udf4 . "|" .
            $udf5 . "|" . $udf6 . "|" . $udf7 . "|" .
            $udf8 . "|" . $udf9 . "|" . $udf10 . "|" . $salt;

        $hash = hash('sha512', trim($hashString));

        /*
        |--------------------------------------------------------------------------
        | Call Easebuzz
        |--------------------------------------------------------------------------
        */

        $response = Http::asForm()->post(
            config('services.easebuzz_upi.base_url') . '/payment/initiateLink',
            [
                'key' => $key,
                'txnid' => $txnid,
                'amount' => $amount,
                'productinfo' => $productinfo,
                'firstname' => $firstname,
                'phone' => $phone,
                'email' => $email,
                'surl' => url('/api/user/payment/easebuzz/webhook'),
                'furl' => url('/api/user/payment/easebuzz/webhook'),
                'hash' => $hash,
                'udf1' => $udf1,
                'method' => $method->method_name,
                'seamless' => 1
            ]
        );

        $gatewayResponse = $response->json();

        if (!isset($gatewayResponse['status']) || $gatewayResponse['status'] != 1) {
            throw new \Exception('Gateway error');
        }

        DB::commit();

        $accessKey = $gatewayResponse['data'];

        return response()->json([
            'status' => true,
            'amount' => $totalAmount,
            'gateway_charge' => $gatewayCharge,
            'redirect_url' => config('services.easebuzz_upi.payment_url') . '/' . $accessKey
        ]);
    } catch (\Exception $e) {

        DB::rollBack();

        return response()->json([
            'status' => false,
            'message' => $e->getMessage()
        ]);
    }
}
 public function paymentmethods(){
    $methods = PaymentMethod::where('is_active', true)->get();

    return response()->json([
        'status' => true,
        'data' => $methods
    ]);
 }
   public function webhook(Request $request)
{
    DB::beginTransaction();

    try {

        $key  = config('services.easebuzz_upi.key');
        $salt = config('services.easebuzz_upi.salt');

        $status = $request->status;
        $firstname = $request->firstname;
        $amount = $request->amount;
        $txnid = $request->txnid;
        $email = $request->email;
        $productinfo = $request->productinfo;
        $udf1 = $request->udf1;
        $received_hash = $request->hash;


        $hashString =
            $salt . "|" .
            $status . "||||||||||" .
            $udf1 . "|" .
            $email . "|" .
            $firstname . "|" .
            $productinfo . "|" .
            $amount . "|" .
            $txnid . "|" .
            $key;

        $calculated_hash = hash("sha512", $hashString);

        if ($calculated_hash !== $received_hash) {

            return response()->json([
                'status' => false,
                'message' => 'Hash mismatch'
            ]);
        }

        /*
        |----------------------------------------------------------
        | Update Payment
        |----------------------------------------------------------
        */

        $payment = InvoicePayment::where('payment_id', $txnid)->first();

        if (!$payment) {
            return response()->json([
                'status' => false,
                'message' => 'Payment not found'
            ]);
        }

        if ($status === "success") {

            $payment->update([
                'payment_status' => 'SUCCESS',
                'transaction_reference' => $request->easepayid
            ]);

            $PurchaseInvoice = PurchaseInvoice::where('purchase_invoice_id', $payment->purchase_invoice_id)
                ->update([
                    'payment_status' => 'PAID'
                ]);
 if (!empty($PurchaseInvoice->linked_sales_invoice_id)) {

                SalesInvoice::where('invoice_id', $PurchaseInvoice->linked_sales_invoice_id)
                    ->update([
                        'payment_status' => 'PAID'
                    ]);
            }

            //  Receipt::create([
            //     'receipt_id' => Str::uuid(),
            //     'purchase_invoice_id' => $payment->purchase_invoice_id,
            //     'amount_paid' => $payment->amount,
            //     'payment_mode' => 'DIGITAL',
            //     'payment_date' => now(),
            //     'transaction_reference' => $request->easepayid
            // ]);
        } else {

            $payment->update([
                'payment_status' => 'FAILED'
            ]);
        }


        DB::commit();

          if($request->status == "success"){
        return redirect("https://uat.bizhubindia.com/dashboard/purchase-invoice?type=success");
    }else{

    return redirect("https://uat.bizhubindia.com/dashboard/purchase-invoice?type=failure");
}

    } catch (\Exception $e) {

        DB::rollBack();

        return response()->json([
            'status' => false,
            'message' => $e->getMessage()
        ]);
    }
}


}
