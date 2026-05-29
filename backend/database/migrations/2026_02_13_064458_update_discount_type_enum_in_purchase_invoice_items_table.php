<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE purchase_invoice_items
            MODIFY discount_type ENUM('Amount', 'Percentage') NULL
        ");
    }

    public function down(): void
    {
        DB::statement("
            ALTER TABLE purchase_invoice_items
            MODIFY discount_type ENUM('AMOUNT', 'PERCENTAGE') NULL
        ");
    }
};
