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
        Schema::create('program_schemes', function (Blueprint $table) {

            $table->char('scheme_id', 36)->primary();

            $table->char('program_id', 36)->index();

            $table->enum('scheme_type', ['FINANCING', 'CUSTOM'])->index();

            $table->string('scheme_name', 150);

            $table->enum('financing_type', ['BUYER', 'SELLER'])->nullable();

            $table->decimal('min_amount', 15, 2)->nullable();
            $table->decimal('max_amount', 15, 2)->nullable();

            $table->decimal('interest_rate_start', 5, 2)->nullable();
            $table->decimal('processing_fee_start', 5, 2)->nullable();

            $table->integer('tenure_months')->nullable();

            $table->char('lender_id', 36)->nullable()->index();

            $table->enum('lender_type', ['NBFC', 'BANK', 'INTERNAL'])->nullable();

            $table->enum('risk_category', ['LOW', 'MEDIUM', 'HIGH'])->nullable();

            $table->json('eligibility')->nullable();
            $table->json('rules_json')->nullable();
            $table->json('media')->nullable();

            $table->integer('version')->default(1);

            $table->enum('status', ['ACTIVE', 'INACTIVE'])->index();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('program_schemes');
    }
};
