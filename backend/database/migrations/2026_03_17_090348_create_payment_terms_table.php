<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_terms', function (Blueprint $table) {

            $table->uuid('payment_term_id')->primary();

            $table->uuid('business_id');

            $table->uuid('reference_id');
            $table->string('reference_type', 50); // QUOTATION / PURCHASE_ORDER / SALES_INVOICE

            $table->string('payment_type', 50); // ADVANCE / PARTIAL / FULL / CREDIT

            $table->decimal('payment_percentage', 5, 2)->nullable();
            $table->decimal('payment_amount', 15, 2)->nullable();

            $table->integer('credit_days')->nullable();
            $table->date('due_date')->nullable();

            $table->integer('term_sequence')->default(1);

            $table->string('remarks', 255)->nullable();

            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();

            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();

            // Indexes
            $table->index('business_id');
            $table->index('reference_id');
            $table->index('reference_type');

            // Foreign Key
            $table->foreign('business_id')
                ->references('business_id')
                ->on('business_profiles')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_terms');
    }
};
