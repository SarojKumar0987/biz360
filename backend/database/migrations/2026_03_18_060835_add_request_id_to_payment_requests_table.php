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
        Schema::table('invoice_payments', function (Blueprint $table) {
                $table->uuid('request_id')->nullable()->after('payment_id');
                $table->uuid('seller_business_id')->nullable()->after('purchase_invoice_id');

                $table->foreign('request_id')
                    ->references('request_id')
                    ->on('payment_requests')
                    ->nullOnDelete();
                $table->foreign('seller_business_id')
                    ->references('business_id')
                    ->on('business_profiles')
                    ->nullOnDelete();
            //
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('invoice_payments', function (Blueprint $table) {
            //
        });
    }
};
