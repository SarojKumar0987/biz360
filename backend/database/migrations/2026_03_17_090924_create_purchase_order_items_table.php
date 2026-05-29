<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_order_items', function (Blueprint $table) {

            $table->uuid('purchase_order_item_id')->primary();

            $table->uuid('purchase_order_id');
            $table->uuid('inventory_id');

            $table->decimal('quantity', 10, 2);
            $table->decimal('unit_price', 12, 2);

            $table->decimal('igst_amount', 12, 2)->nullable();
            $table->decimal('cgst_amount', 12, 2)->nullable();
            $table->decimal('sgst_amount', 12, 2)->nullable();

            $table->decimal('total_amount', 14, 2);

            $table->enum('discount_type', ['AMOUNT', 'PERCENTAGE'])->nullable();
            $table->decimal('discount_amount', 14, 2)->nullable();

            $table->enum('tax_type', ['IGST', 'CGST_SGST'])->nullable();

            $table->dateTime('created_at');

            // Foreign Keys
            $table->foreign('purchase_order_id')
                ->references('purchase_order_id')
                ->on('purchase_orders')
                ->onDelete('cascade');

            $table->foreign('inventory_id')
                ->references('inventory_id')
                ->on('inventories')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_order_items');
    }
};
