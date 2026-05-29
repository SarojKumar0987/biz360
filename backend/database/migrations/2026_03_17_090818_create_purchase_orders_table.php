<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_orders', function (Blueprint $table) {

            $table->uuid('purchase_order_id')->primary();
            $table->string('purchase_order_number', 50)->unique();

            $table->uuid('quotation_id')->nullable();

            $table->uuid('buyer_business_id');
            $table->uuid('seller_business_id');

            $table->date('order_date');
            $table->string('place_of_supply', 50);

            $table->json('seller_info');
            $table->json('buyer_info');

            $table->uuid('payment_term_id')->nullable();

            $table->decimal('subtotal', 14, 2);
            $table->decimal('tax_amount', 14, 2);
            $table->decimal('total_amount', 14, 2);

            $table->string('current_status', 50);

            $table->boolean('po_locked')->default(0);

            $table->dateTime('cancelled_at')->nullable();
            $table->text('cancel_reason')->nullable();

            $table->string('internal_note', 255)->nullable();

            $table->dateTime('created_at');
            $table->dateTime('updated_at');

            // Foreign Keys
            $table->foreign('quotation_id')
                ->references('quotation_id')
                ->on('quotations')
                ->nullOnDelete();

            $table->foreign('payment_term_id')
                ->references('payment_term_id')
                ->on('payment_terms')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_orders');
    }
};
