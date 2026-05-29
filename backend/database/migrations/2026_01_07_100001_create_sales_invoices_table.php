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
        Schema::create('sales_invoices', function (Blueprint $table) {
            $table->uuid('invoice_id')->primary();
            $table->foreignUuid('business_id')->constrained('business_profiles', 'business_id')->onDelete('cascade');
            $table->foreignUuid('customer_id')->constrained('customers', 'customer_id');
            $table->foreignUuid('program_id')->constrained('programs', 'program_id');
            $table->string('invoice_number', 50)->unique();
            $table->string('program_reference_no', 50)->nullable()->unique();
            $table->enum('invoice_type', ['DRAFT', 'STANDARD', 'FINANCED', 'PROGRAM']);
            $table->date('invoice_date');
            $table->date('due_date');
            $table->string('place_of_supply', 50);
            $table->integer('credit_period_days');
            $table->json('seller_info');
            $table->json('buyer_info');
            $table->json('authorised_sign_details')->nullable();
            $table->json('invoice_meta_data')->nullable();
            $table->json('bank_details')->nullable();
            $table->decimal('subtotal', 14, 2);
            $table->decimal('tax_amount', 14, 2);
            $table->decimal('total_amount', 14, 2);
            $table->boolean('allow_manual_payment');
            $table->boolean('allow_partial_payment');
            $table->string('current_status', 50);
            $table->unsignedBigInteger('financing_lender_id')->nullable();
            $table->enum('financing_status', ['REQUESTED', 'APPROVED', 'REJECTED'])->nullable();
            $table->timestamp('last_action_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->text('cancel_reason')->nullable();
            $table->enum('invoice_source', ['BHARAT_CONNECT', 'BIZHUBINDIA']);
            $table->boolean('invoice_locked')->default(false);
            $table->enum('payment_route', ['SELLER', 'LENDER'])->default('SELLER');
            $table->string('internal_note', 255)->nullable();
            $table->decimal('paid_amount', 14, 2)->default(0);
            $table->enum('payment_status', ['UNPAID', 'PARTIAL', 'PAID'])->default('UNPAID');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sales_invoices');
    }
};
