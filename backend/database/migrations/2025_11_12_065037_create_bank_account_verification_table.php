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
        // Drop the old table if it exists
        Schema::dropIfExists('bank_account_verification');
        // Create new table
        Schema::create('bank_account_verification', function (Blueprint $table) {
            $table->uuid('verification_id')->primary();
            $table->foreignUuid('business_id')->constrained('business_profiles', 'business_id')->onDelete('cascade');
            $table->string('bank_name', 100);
            $table->string('ifsc', 15);
            $table->string('account_no_masked', 20);
            $table->string('account_no_full', 20);
            $table->enum('verification_status', ['pending', 'success', 'failed'])->default('pending');
            $table->timestamp('verified_at')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->index(['business_id', 'verification_status']);
            $table->index('ifsc');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bank_account_verification');
    }
};
