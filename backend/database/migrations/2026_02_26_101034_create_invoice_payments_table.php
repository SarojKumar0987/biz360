<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoice_payments', function (Blueprint $table) {

            // Primary Key (UUID)
            $table->uuid('payment_id')->primary();

            // Invoice References
            $table->uuid('sales_invoice_id')->nullable();
            $table->uuid('purchase_invoice_id')->nullable();

            // Business Info
            $table->char('payer_business_id', 36);

            // Payment Details
            $table->enum('payee_type', ['SELLER', 'LENDER']);
            $table->decimal('amount', 14, 2);
            $table->enum('payment_mode', ['DIGITAL', 'MANUAL']);
            $table->enum('payment_status', ['SUCCESS', 'FAILED', 'PENDING']);

            // Transaction Info
            $table->string('transaction_reference', 100)->nullable();
            $table->dateTime('payment_date');

            // Proof Section
            $table->enum('proof_type', ['IMAGE', 'PDF', 'LINK'])->nullable();
            $table->string('payment_proof')->nullable();
            $table->enum('proof_uploaded_by', ['BUYER', 'SELLER'])->nullable();

            // Timestamps
            $table->dateTime('created_at');
            $table->dateTime('updated_at')->nullable();

            /*
            |--------------------------------------------------------------------------
            | Foreign Keys
            |--------------------------------------------------------------------------
            */

            $table->foreign('sales_invoice_id')
                ->references('invoice_id')
                ->on('sales_invoices')
                ->onDelete('cascade');

            $table->foreign('purchase_invoice_id')
                ->references('purchase_invoice_id')
                ->on('purchase_invoices')
                ->onDelete('cascade');

            /*
            |--------------------------------------------------------------------------
            | Indexes
            |--------------------------------------------------------------------------
            */

            $table->index('sales_invoice_id');
            $table->index('purchase_invoice_id');
            $table->index('payer_business_id');
            $table->index('payment_status');
            $table->index('transaction_reference');
        });

        /*
        |--------------------------------------------------------------------------
        | Check Constraint
        |--------------------------------------------------------------------------
        | Ensures only one invoice reference is filled
        */

        DB::statement("
            ALTER TABLE invoice_payments
            ADD CONSTRAINT chk_invoice_reference
            CHECK (
                (sales_invoice_id IS NOT NULL AND purchase_invoice_id IS NULL)
                OR
                (sales_invoice_id IS NULL AND purchase_invoice_id IS NOT NULL)
            )
        ");
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice_payments');
    }
};
