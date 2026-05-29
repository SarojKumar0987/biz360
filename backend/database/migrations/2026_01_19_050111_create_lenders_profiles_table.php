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
        Schema::create('lenders_profiles', function (Blueprint $table) {
            $table->uuid('lender_id')->primary();
            $table->string('lender_code', 50)->unique();
            $table->string('lender_name');
            $table->enum('lender_type', ['BANK', 'NBFC', 'FINTECH', 'OTHER']);
            $table->string('contact_email')->nullable();
            $table->string('contact_phone', 20)->nullable();
            $table->string('bank_name');
            $table->string('account_number', 50);
            $table->string('ifsc_code', 20);
            $table->string('account_holder_name');
            $table->enum('account_type', ['COLLECTION', 'SETTLEMENT']);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lenders_profiles');
    }
};
