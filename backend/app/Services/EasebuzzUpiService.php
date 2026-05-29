<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class EasebuzzUpiService
{
    public function initiatePayment($payment, $invoice, $customer)
    {
        $key  = config('services.easebuzz.key');
        $salt = config('services.easebuzz.salt');

        $txnid = $payment->payment_id;
        $amount = number_format($payment->amount, 2, '.', '');
        $productinfo = "Invoice Payment";
        $firstname = $customer['name'];
        $email = $customer['email'];

        // UDF fields
        $udf1 = $invoice->purchase_invoice_id ?? '';
        $udf2 = '';
        $udf3 = '';
        $udf4 = '';
        $udf5 = '';
        $udf6 = '';
        $udf7 = '';
        $udf8 = '';
        $udf9 = '';
        $udf10 = '';

        // Hash Sequence
        $hashString = $key . "|" . $txnid . "|" . $amount . "|" . $productinfo . "|" .
            $firstname . "|" . $email . "|" .
            $udf1 . "|" . $udf2 . "|" . $udf3 . "|" . $udf4 . "|" .
            $udf5 . "|" . $udf6 . "|" . $udf7 . "|" .
            $udf8 . "|" . $udf9 . "|" . $udf10 . "|" . $salt;

        $hash = hash('sha512', $hashString);

        $response = Http::asForm()->post(
            config('services.easebuzz.base_url') . '/payment/initiateLink',
            [
                'key' => $key,
                'txnid' => $txnid,
                'amount' => $amount,
                'productinfo' => $productinfo,
                'firstname' => $firstname,
                'phone' => $customer['phone'],
                'email' => $email,
                'surl' => route('easebuzz.success'),
                'furl' => route('easebuzz.failure'),
                'hash' => $hash,
                'udf1' => $udf1,
                'request_flow' => 'SEAMLESS',
                'show_payment_mode' => 'UPI'
            ]
        );

        if ($response->successful()) {
            return $response->json() ?? [];
        }

        return [];
    }
}
