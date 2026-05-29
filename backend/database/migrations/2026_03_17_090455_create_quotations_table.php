<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotations', function (Blueprint $table) {

            $table->uuid('quotation_id')->primary();
            $table->string('quotation_number', 50)->unique();

            $table->uuid('business_id');
            $table->uuid('customer_id');

            $table->date('quotation_date');
            $table->date('valid_until');
            $table->string('place_of_supply', 50);

            $table->json('seller_info');
            $table->json('buyer_info');

            $table->json('authorised_sign_details')->nullable();
            $table->json('quotation_meta_data')->nullable();
            $table->json('bank_details')->nullable();

            $table->uuid('payment_term_id')->nullable();

            $table->decimal('subtotal', 14, 2);
            $table->decimal('tax_amount', 14, 2);
            $table->decimal('total_amount', 14, 2);

            $table->string('current_status', 50);
            $table->boolean('quotation_locked')->default(0);

            $table->uuid('converted_purchase_order_id')->nullable();

            $table->dateTime('last_action_at')->nullable();
            $table->dateTime('cancelled_at')->nullable();
            $table->text('cancel_reason')->nullable();

            $table->enum('quotation_source', ['PLATFORM', 'EMAIL']);

            $table->string('internal_note', 255);

            $table->timestamps();

            $table->foreign('customer_id')->references('customer_id')->on('customers')->onDelete('cascade');
            $table->foreign('payment_term_id')->references('payment_term_id')->on('payment_terms')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotations');
    }
};
