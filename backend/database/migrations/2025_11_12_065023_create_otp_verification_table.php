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
        Schema::create('otp_verifications', function (Blueprint $table) {
            $table->uuid('otp_id')->primary();
            $table->enum('contact_type', ['mobile', 'email']);
            $table->string('contact_value', 100);
            $table->string('otp_code', 255)->nullable();
            $table->timestamp('expiry_time')->nullable();
            $table->boolean('is_verified')->default(false);
            $table->timestamp('verified_at')->nullable();
            $table->integer('retry_count')->default(0);
            $table->string('source', 50);
            $table->timestamps();

            $table->index(['contact_type', 'contact_value', 'is_verified']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('otp_verification');
    }
};
