<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('business_details_bharat_connect', function (Blueprint $table) {
            $table->id('id');

            // Business Profile Reference
            $table->uuid('business_id')->index()->foreign()->references('business_id')->on('business_profiles')->onDelete('cascade');
            // Event
            $table->string('event')->nullable()->index();

            $table->string('easebuzz_user_id')->nullable()->index();

            // Bharat Connect Details
            $table->string('b2b_id')->nullable()->index();
            $table->string('sub_business_b2b_id_description')->nullable();
            $table->string('sub_business_privacy_type')->nullable();
            $table->string('sub_business_unit_type')->nullable();
            $table->string('bharat_connect_status')->nullable();
            $table->string('transaction_id')->nullable();
            $table->string('result')->nullable();
            $table->string('error_code')->nullable();
            $table->text('error_detail')->nullable();
            $table->string('error_field')->nullable();

            // Parent Details
            $table->unsignedBigInteger('master_parent_id')->nullable();
            $table->string('master_parent_b2b_id')->nullable();
            $table->unsignedBigInteger('immediate_parent_id')->nullable();
            $table->string('immediate_parent_b2b_id')->nullable();

            // KYC Core
            $table->string('kyc_token')->nullable()->index();
            $table->string('kyc_status')->nullable()->index();
            $table->unsignedTinyInteger('verification_level')->nullable();
            $table->string('verification_level_kyc_status')->nullable();
            $table->string('entity_type')->nullable();

            // Optional Corporate Identifiers
            $table->string('mcc_code')->nullable();
            $table->string('cin')->nullable();
            $table->string('din')->nullable();

            // Consent
            $table->string('consent_event_description')->nullable();
            $table->text('consent_url')->nullable();
            $table->string('consent_parameter')->nullable();
            $table->string('consent_status')->nullable();
            $table->timestamp('consent_timestamp')->nullable();

            // JSON Columns for KYC Details
            $table->json('kyc_basic_details')->nullable();
            $table->json('kyc_bank_details')->nullable();
            $table->json('primary_business_identifier')->nullable();
            $table->json('other_business_identifiers')->nullable();

            $table->timestamps();

        });
    }

    public function down(): void
    {
        Schema::dropIfExists('business_details_bharat_connect');
    }
};
