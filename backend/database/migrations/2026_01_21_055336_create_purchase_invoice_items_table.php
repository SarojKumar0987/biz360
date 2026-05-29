<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_invoice_items', function (Blueprint $table) {

            $table->bigIncrements('purchase_invoice_item_id');

            // FK → purchase_invoices (BIGINT)
            $table->unsignedBigInteger('purchase_invoice_id');

            // FK → inventories (UUID)
            $table->uuid('inventory_id');

            /*
            |--------------------------------------------------------------------------
            | Item Snapshot
            |--------------------------------------------------------------------------
            */

            $table->string('item_name', 255);

            $table->string('hsn_code', 20)->nullable();

            $table->decimal('quantity', 10, 2);

            $table->decimal('unit_price', 12, 2);

            $table->enum('discount_type', [
                'AMOUNT',
                'PERCENTAGE'
            ])->nullable();

            $table->decimal('discount_value', 12, 2)->nullable();

            $table->enum('tax_type', [
                'IGST',
                'CGST_SGST'
            ])->nullable();

            $table->decimal('igst_amount', 12, 2)->nullable();
            $table->decimal('cgst_amount', 12, 2)->nullable();
            $table->decimal('sgst_amount', 12, 2)->nullable();

            $table->decimal('total_amount', 14, 2);

            $table->dateTime('created_at');

            /*
            |--------------------------------------------------------------------------
            | Foreign keys
            |--------------------------------------------------------------------------
            */

            $table->foreign('purchase_invoice_id')
                ->references('purchase_invoice_id')
                ->on('purchase_invoices')
                ->cascadeOnDelete();

            $table->foreign('inventory_id')
                ->references('inventory_id')
                ->on('inventories') // ✅ correct table name
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_invoice_items');
    }
};
