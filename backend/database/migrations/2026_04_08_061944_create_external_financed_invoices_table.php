<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('external_financed_invoices', function (Blueprint $table) {
            $table->uuid('id')->primary();
            
            // Links
            $table->uuid('invoice_id')->unique(); 
            $table->uuid('request_id')->nullable()->index(); 
            $table->uuid('lender_id')->nullable()->index();
            
            // Terms (matching your 14,2 format)
            $table->decimal('financed_amount', 14, 2);
            $table->decimal('interest_rate', 5, 2)->nullable();
            $table->integer('tenure_days')->nullable();
            
            // Repayment status from Buyer to Lender
            $table->enum('repayment_status', ['pending', 'partially_paid', 'settled'])->default('pending')->index();
            
            // Tracking
            $table->string('disbursement_reference_no')->nullable(); 
            $table->timestamp('disbursed_at')->nullable();
            
            $table->json('lender_bank_details')->nullable(); 
            $table->timestamps();

            // Foreign Keys
            $table->foreign('invoice_id')->references('invoice_id')->on('sales_invoices')->onDelete('cascade');
            $table->foreign('request_id')->references('request_id')->on('financing_requests')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('external_financed_invoices');
    }
};