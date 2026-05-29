<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('invoice_items', function (Blueprint $table) {
            $table->uuid('invoice_item_id')->primary();
            $table->foreignUuid('invoice_id')->constrained('sales_invoices', 'invoice_id')->cascadeOnDelete();
            $table->foreignUuid('inventory_id')->constrained('inventories', 'inventory_id');
            $table->decimal('quantity', 10, 2);
            $table->decimal('unit_price', 12, 2);
            $table->decimal('igst_amount', 12, 2)->nullable();
            $table->decimal('cgst_amount', 12, 2)->nullable();
            $table->decimal('sgst_amount', 12, 2)->nullable();
            $table->decimal('total_amount', 14, 2);
            $table->enum('discount_type', ['Amount', 'Percentage'])->nullable();
            $table->decimal('discount_amount', 14, 2)->nullable();
            $table->enum('tax_type', ['IGST', 'CGST_SGST'])->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoice_items');
    }
};
