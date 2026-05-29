<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_invoices', function (Blueprint $table) {

            $table->bigIncrements('purchase_invoice_id');

            $table->string('purchase_invoice_number', 50)->unique();

            // UUID
            $table->char('buyer_business_id', 36);

            /*
            |--------------------------------------------------------------------------
            | UUID Foreign Keys (FIXED)
            |--------------------------------------------------------------------------
            */

            $table->char('seller_customer_id', 36)->nullable();
            $table->char('linked_sales_invoice_id', 36)->nullable();

            $table->enum('source_platform', [
                'BHARAT_CONNECT',
                'BIZHUBINDIA',
                'MANUAL'
            ]);

            $table->date('invoice_date');
            $table->date('due_date')->nullable();
            $table->integer('credit_period_days')->nullable();

            // snapshots
            $table->json('seller_info');
            $table->json('buyer_info');

            $table->decimal('subtotal', 14, 2);
            $table->decimal('tax_amount', 14, 2);
            $table->decimal('total_amount', 14, 2);

            $table->decimal('paid_amount', 14, 2)->default(0);

            $table->enum('payment_status', [
                'UNPAID',
                'PARTIALLY_PAID',
                'PAID'
            ]);

         $table->enum('current_status', ['DRAFT', 'RECEIVED', 'ACCEPTED', 'REJECTED', 'CANCELLED'])->default('DRAFT');
            $table->text('rejection_reason')->nullable();

            $table->string('internal_note', 255)->nullable();

            $table->boolean('inventory_posted')->default(false);

            $table->dateTime('received_at');
            $table->dateTime('last_action_at')->nullable();

            $table->timestamps();

            /*
            |--------------------------------------------------------------------------
            | Foreign key constraints (UUID)
            |--------------------------------------------------------------------------
            */

            $table->foreign('seller_customer_id')
                ->references('customer_id')
                ->on('customers')
                ->nullOnDelete();

            $table->foreign('linked_sales_invoice_id')
                ->references('invoice_id')
                ->on('sales_invoices')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_invoices');
    }
};
