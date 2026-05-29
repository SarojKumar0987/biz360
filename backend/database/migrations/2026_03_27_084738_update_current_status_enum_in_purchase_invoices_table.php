<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE purchase_invoices
            MODIFY current_status ENUM(
                'DRAFT',
                'RECEIVED',
                'ACCEPTED',
                'REJECTED',
                'CANCELLED',
                'RETURNED',
                'PARTIAL_PAID',
                'PAID',
                'PAYMENT_REQUESTED',
                'PAYMENT_REQUESTED_UPDATED',
                'PAYMENT_REQUESTED_CANCELLED',
                'PAYMENT_REQUESTED_REJECTED',
                'PAYMENT_REQUESTED_ACCEPTED',
                'CLOSED'
            ) DEFAULT 'DRAFT'
        ");
    }

    public function down(): void
    {
        DB::statement("
            ALTER TABLE purchase_invoices
            MODIFY current_status ENUM(
               'DRAFT',
                'RECEIVED',
                'ACCEPTED',
                'REJECTED',
                'CANCELLED',
                'RETURNED',
                'PARTIAL_PAID',
                'PAID',
                'PAYMENT_REQUESTED',
                'PAYMENT_REQUESTED_UPDATED',
                'PAYMENT_REQUESTED_CANCELLED',
                'PAYMENT_REQUESTED_REJECTED',
                'PAYMENT_REQUESTED_ACCEPTED'
            ) DEFAULT 'DRAFT'
        ");
    }
};
