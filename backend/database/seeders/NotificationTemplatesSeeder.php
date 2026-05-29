<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\NotificationTemplate;

class NotificationTemplatesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $templates = [
            [
                'event_type' => 'INVOICE_SENT',
                'channel' => 'IN_APP',
                'subject' => 'Invoice Sent',
                'icon' => null,
                'template_body' => 'Invoice {{invoice_number}} for ₹{{amount}} has been sent to {{buyer_name}} on BizhubIndia. Due date: {{due_date}}.',
                'variables' => ['invoice_number', 'amount', 'buyer_name', 'due_date'],
                'is_active' => true,
            ],
            [
                'event_type' => 'INVOICE_RECEIVED_BIZHUB',
                'channel' => 'IN_APP',
                'subject' => 'Invoice Received',
                'icon' => null,
                'template_body' => 'You have received Invoice {{invoice_number}} from {{seller_name}} for ₹{{amount}} on BizhubIndia. Due date: {{due_date}}.',
                'variables' => ['invoice_number', 'seller_name', 'amount', 'due_date'],
                'is_active' => true,
            ],
            [
                'event_type' => 'INVOICE_RECEIVED_BHARAT_CONNECT',
                'channel' => 'IN_APP',
                'subject' => 'Invoice Received',
                'icon' => null,
                'template_body' => 'Invoice {{invoice_number}} from {{seller_name}} for ₹{{amount}} has been received via Bharat Connect. Due date: {{due_date}}.',
                'variables' => ['invoice_number', 'seller_name', 'amount', 'due_date'],
                'is_active' => true,
            ],
            [
                'event_type' => 'INVOICE_ACCEPTED',
                'channel' => 'IN_APP',
                'subject' => 'Invoice Accepted',
                'icon' => null,
                'template_body' => 'Invoice {{invoice_number}} for ₹{{amount}} has been accepted by {{buyer_name}}.',
                'variables' => ['invoice_number', 'amount', 'buyer_name'],
                'is_active' => true,
            ],
            [
                'event_type' => 'INVOICE_REJECTED',
                'channel' => 'IN_APP',
                'subject' => 'Invoice Rejected',
                'icon' => null,
                'template_body' => 'Invoice {{invoice_number}} for ₹{{amount}} has been rejected by {{buyer_name}}. Reason: {{rejection_reason}}.',
                'variables' => ['invoice_number', 'amount', 'buyer_name', 'rejection_reason'],
                'is_active' => true,
            ],
            [
                'event_type' => 'PAYMENT_REQUESTED',
                'channel' => 'IN_APP',
                'subject' => 'Payment Requested',
                'icon' => null,
                'template_body' => 'Payment has been requested for Invoice {{invoice_number}} amounting to ₹{{amount}}. Due date: {{due_date}}.',
                'variables' => ['invoice_number', 'amount', 'due_date'],
                'is_active' => true,
            ],
            [
                'event_type' => 'INVOICE_DUE_TODAY',
                'channel' => 'IN_APP',
                'subject' => 'Invoice Due Today',
                'icon' => null,
                'template_body' => 'Invoice {{invoice_number}} for ₹{{amount}} is due today ({{due_date}}). Please complete payment to avoid delays.',
                'variables' => ['invoice_number', 'amount', 'due_date'],
                'is_active' => true,
            ],
            [
                'event_type' => 'INVOICE_OVERDUE',
                'channel' => 'IN_APP',
                'subject' => 'Invoice Overdue',
                'icon' => null,
                'template_body' => 'Invoice {{invoice_number}} is overdue by {{overdue_days}} days. Outstanding amount is ₹{{amount}}.',
                'variables' => ['invoice_number', 'overdue_days', 'amount'],
                'is_active' => true,
            ],
            [
                'event_type' => 'PAYMENT_SUCCESS',
                'channel' => 'IN_APP',
                'subject' => 'Payment Successful',
                'icon' => null,
                'template_body' => 'Payment of ₹{{amount}} for Invoice {{invoice_number}} has been completed successfully on {{payment_date}}.',
                'variables' => ['amount', 'invoice_number', 'payment_date'],
                'is_active' => true,
            ],
            [
                'event_type' => 'PAYMENT_FAILED',
                'channel' => 'IN_APP',
                'subject' => 'Payment Failed',
                'icon' => null,
                'template_body' => 'Payment for Invoice {{invoice_number}} amounting to ₹{{amount}} has failed. Please retry or choose another payment method.',
                'variables' => ['invoice_number', 'amount'],
                'is_active' => true,
            ],
            [
                'event_type' => 'RECEIPT_GENERATED',
                'channel' => 'IN_APP',
                'subject' => 'Receipt Generated',
                'icon' => null,
                'template_body' => 'Receipt {{receipt_number}} has been generated for payment of ₹{{amount}} for the invoice {{invoice_number}}.',
                'variables' => ['receipt_number', 'amount', 'invoice_number'],
                'is_active' => true,
            ],
            [
                'event_type' => 'MANUAL_PAYMENT_SUBMITTED',
                'channel' => 'IN_APP',
                'subject' => 'Manual Payment Submitted',
                'icon' => null,
                'template_body' => 'Manual payment of ₹{{amount}} for Invoice {{invoice_number}} has been submitted and is under verification.',
                'variables' => ['amount', 'invoice_number'],
                'is_active' => true,
            ],
            [
                'event_type' => 'MANUAL_PAYMENT_APPROVED',
                'channel' => 'IN_APP',
                'subject' => 'Manual Payment Approved',
                'icon' => null,
                'template_body' => 'Manual payment of ₹{{amount}} for Invoice {{invoice_number}} has been verified successfully.',
                'variables' => ['amount', 'invoice_number'],
                'is_active' => true,
            ],
            [
                'event_type' => 'MANUAL_PAYMENT_REJECTED',
                'channel' => 'IN_APP',
                'subject' => 'Manual Payment Rejected',
                'icon' => null,
                'template_body' => 'Manual payment for Invoice {{invoice_number}} has been rejected. Reason: {{rejection_reason}}.',
                'variables' => ['invoice_number', 'rejection_reason'],
                'is_active' => true,
            ],
            [
                'event_type' => 'INVOICE_CANCELLED',
                'channel' => 'IN_APP',
                'subject' => 'Invoice Cancelled',
                'icon' => null,
                'template_body' => 'Invoice {{invoice_number}} for ₹{{amount}} has been cancelled by {{seller_name}}.',
                'variables' => ['invoice_number', 'amount', 'seller_name'],
                'is_active' => true,
            ],
            [
                'event_type' => 'INVOICE_CLOSED',
                'channel' => 'IN_APP',
                'subject' => 'Invoice Closed',
                'icon' => null,
                'template_body' => 'Invoice {{invoice_number}} has been fully settled and closed successfully on {{closure_date}}.',
                'variables' => ['invoice_number', 'closure_date'],
                'is_active' => true,
            ],
        ];

        foreach ($templates as $template) {
            // Use firstOrCreate to avoid duplicates
            NotificationTemplate::firstOrCreate(
                [
                    'event_type' => $template['event_type'],
                    'channel' => $template['channel'],
                ],
                $template
            );
        }
    }
}
