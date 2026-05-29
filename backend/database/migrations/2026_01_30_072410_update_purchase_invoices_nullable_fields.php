<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('purchase_invoices', function (Blueprint $table) {

            // Drop foreign key for seller_customer_id
            $table->dropForeign(['seller_customer_id']);

            // Make fields nullable
            $table->string('purchase_invoice_number', 50)->nullable()->change();
            $table->char('buyer_business_id', 36)->nullable()->change();

            $table->char('seller_customer_id', 36)->nullable()->change();
            $table->char('linked_sales_invoice_id', 36)->nullable()->change();

            $table->enum('source_platform', [
                'BHARAT_CONNECT',
                'BIZHUBINDIA',
                'MANUAL'
            ])->nullable()->change();

            $table->date('invoice_date')->nullable()->change();
            $table->date('due_date')->nullable()->change();
            $table->integer('credit_period_days')->nullable()->change();

            $table->json('seller_info')->nullable()->change();
            $table->json('buyer_info')->nullable()->change();

            $table->decimal('subtotal', 14, 2)->nullable()->change();
            $table->decimal('tax_amount', 14, 2)->nullable()->change();
            $table->decimal('total_amount', 14, 2)->nullable()->change();

            $table->decimal('paid_amount', 14, 2)->nullable()->change();

            $table->enum('payment_status', [
                'UNPAID',
                'PARTIALLY_PAID',
                'PAID'
            ])->nullable()->change();

            $table->enum('current_status', [
                'DRAFT',
                'RECEIVED',
                'ACCEPTED',
                'REJECTED',
                'CANCELLED'
            ])->nullable()->change();

            $table->text('rejection_reason')->nullable()->change();
            $table->string('internal_note', 255)->nullable()->change();

            $table->boolean('inventory_posted')->nullable()->change();

            $table->dateTime('received_at')->nullable()->change();
            $table->dateTime('last_action_at')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('purchase_invoices', function (Blueprint $table) {

            // Restore foreign key if rollback needed
            $table->foreign('seller_customer_id')
                ->references('customer_id')
                ->on('customers')
                ->nullOnDelete();
        });
    }
};
