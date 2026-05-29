<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_requests', function (Blueprint $table) {

            $table->uuid('request_id')->primary();

            $table->uuid('invoice_id');
            $table->uuid('seller_business_id');
            $table->uuid('buyer_business_id');

            // ✅ FIX: ADD THIS COLUMN
            $table->uuid('requesting_business_id');

            $table->enum('request_type', ['manual', 'payment_link']);

            $table->decimal('due_amount', 12, 2);

            $table->enum('request_mode', ['Full', 'Partial']);
            $table->decimal('request_amount', 12, 2);

            $table->date('next_due_date')->nullable();

            $table->json('bank_details')->nullable();
            $table->string('upi_id')->nullable();

            $table->enum('payment_status', ['paid', 'not_paid'])->default('not_paid');
            $table->uuid('payment_id')->nullable();
            $table->text('remarks')->nullable();

            $table->timestamps();

            // ✅ Foreign Keys
            $table->foreign('invoice_id')
                ->references('invoice_id')
                ->on('sales_invoices')
                ->cascadeOnDelete();

            $table->foreign('payment_id')
                ->references('payment_id')
                ->on('invoice_payments')
                ->nullOnDelete();

            $table->foreign('requesting_business_id')
                ->references('business_id')
                ->on('business_profiles')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_requests');
    }
};