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
        Schema::create('business_profiles', function (Blueprint $table) {
            $table->uuid('business_id')->primary();
            $table->foreignUuid('user_id')->constrained('business_user', 'user_id')->onDelete('cascade');
            $table->string('b2b_id')->nullable();
            $table->string('business_name')->nullable();
            $table->string('trade_name')->nullable();
            $table->string('business_logo')->nullable();
            $table->string('gstin', 15)->nullable();
            $table->json('sector')->nullable();
            $table->enum('profile_status', ['active', 'inactive'])->default('inactive');
            $table->json('industry_type')->nullable();
            $table->json('product_preference')->nullable();
            $table->string('onboarded_as')->nullable();
            $table->json('primary_address')->nullable();
            $table->string('primary_email')->nullable();
            $table->bigInteger('bank_linked_mobile')->nullable();
            $table->string('primary_bank_name')->nullable();
            $table->string('primary_bank_ifsc')->nullable();
            $table->string('primary_bank_account_no')->nullable();
            $table->string('primary_bank_account_type')->nullable();
            $table->boolean('verified')->default(false);
            $table->json('contact_person')->nullable();
            $table->string('gst_proof')->nullable();
            $table->string('account_proof')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->engine = 'InnoDB';
        });
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('business_profiles');
    }
};
