<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE notification
            MODIFY entity_type ENUM(
                'SALES_INVOICE',
                'PURCHASE_INVOICE',
                'PAYMENT',
                'RECEIPT',
                'FINANCING',
                'QUOTATION',
                'NEW_ENTITY'
            )
        ");
    }

    public function down(): void
    {
        DB::statement("
            ALTER TABLE notification
            MODIFY entity_type ENUM(
                'SALES_INVOICE',
                'PURCHASE_INVOICE',
                'PAYMENT',
                'RECEIPT',
                'FINANCING'
            )
        ");
    }
};
