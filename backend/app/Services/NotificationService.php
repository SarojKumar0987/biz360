<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\NotificationTemplate;
use App\Models\SalesInvoice;
use App\Models\Customer;
use App\Models\BusinessProfile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class NotificationService
{
    public function sendSalesInvoiceNotification(SalesInvoice $invoice, $eventType = 'INVOICE_SENT')
    {
        /*
        |--------------------------------------------------------------------------
        | STEP 1 → Get Template
        |--------------------------------------------------------------------------
        */

        $template = NotificationTemplate::where('event_type', $eventType)
            ->where('channel', 'IN_APP')
            ->where('is_active', true)
            ->first();

        if (!$template) {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | STEP 2 → Load Customer
        |--------------------------------------------------------------------------
        */

        $customer = Customer::find($invoice->customer_id);

        if (!$customer) {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | STEP 3 → Prepare Variables
        |--------------------------------------------------------------------------
        */

        $variables = [
            'invoice_number' => $invoice->invoice_number,
            'amount'         => $invoice->total_amount,
            'buyer_name'     => $customer->customer_name,
            'seller_name'    => $invoice->seller_info['name'] ?? '',
            'due_date'       => $invoice->due_date,
        ];

        $message = $template->template_body;

        foreach ($variables as $key => $value) {
            $message = str_replace('{{'.$key.'}}', $value, $message);
        }

        /*
        |--------------------------------------------------------------------------
        | STEP 4 → Check If Customer Is Platform User
        |--------------------------------------------------------------------------
        */

        if (!empty($customer->business_id)) {

            // ✅ Registered Business User

            Notification::create([
                'notification_id' => Str::uuid(),
                'business_id'     => $customer->business_id,
                'event_type'      => $eventType,
                'entity_type'     => 'SALES_INVOICE',
                'entity_id'       => $invoice->invoice_id,
                'icon'            => $template->icon ?? 'invoice.png',
                'title'           => $template->subject,
                'description'     => $message,
                'channel'         => 'IN_APP',
                'triggered_at'    => now(),
            ]);

            // Send Email Also
            $business = BusinessProfile::where('business_id', $customer->business_id)->first();

            if ($business && !empty($business->email)) {
                $this->sendMail($business->email, $template->subject, $message);
            }

        } else {

            /*
            |--------------------------------------------------------------------------
            | External Customer → Only Email
            |--------------------------------------------------------------------------
            */

            if (!empty($customer->email)) {
                $this->sendMail($customer->email, $template->subject, $message);
            }
        }
    }

    private function sendMail($email, $subject, $message)
    {
        Mail::raw($message, function ($mail) use ($email, $subject) {
            $mail->to($email)
                ->subject($subject);
        });
    }
}
