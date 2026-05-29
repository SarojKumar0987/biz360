<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('receipts', function (Blueprint $table) {

            $table->uuid('receipt_id')->primary();

            $table->string('receipt_number', 50)->unique();

            $table->uuid('sales_invoice_id');

            $table->uuid('buyer_business_id');

            $table->uuid('seller_business_id');

            $table->uuid('payment_id');

            $table->decimal('receipt_amount', 14, 2);

            $table->dateTime('receipt_date');

            $table->text('remarks')->nullable();

            $table->boolean('sent_to_buyer')->default(false);

            $table->timestamp('created_at');

            /*
            |-------------------------------------
            | Foreign Keys
            |-------------------------------------
            */

            $table->foreign('sales_invoice_id')
                ->references('invoice_id')
                ->on('sales_invoices')
                ->cascadeOnDelete();

            $table->foreign('payment_id')
                ->references('payment_id')
                ->on('invoice_payments')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('receipts');
    }
};
