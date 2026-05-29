<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gst_details', function (Blueprint $table) {
            $table->uuid('gst_id')->primary();
            $table->foreignUuid('user_id')->constrained('business_user', 'user_id')->onDelete('cascade');
            $table->string('gstin', 15)->unique();
            $table->integer('http_response_code');
            $table->string('client_ref_num')->nullable();
            $table->uuid('request_id')->nullable();
            $table->integer('result_code')->nullable();
            $table->string('pan_no', 10)->nullable();
            $table->string('legal_name')->nullable();
            $table->string('trade_name')->nullable();
            $table->date('registration_date')->nullable();
            $table->string('gst_status')->nullable();
            $table->string('taxpayer_type')->nullable();
            $table->json('primary_business_place')->nullable();
            $table->json('additional_business_places')->nullable();
            $table->string('mandated_einvoice')->nullable();
            $table->string('einvoice_enabled')->nullable();
            $table->string('is_field_visit_done')->nullable();
            $table->string('contacted_name')->nullable();
            $table->string('contacted_mobile')->nullable();
            $table->string('contacted_email')->nullable();
            $table->boolean('aadhaar_verified')->default(false);
            $table->boolean('ekyc_verified')->default(false);
            $table->string('constitution_type')->nullable();
            $table->text('jurisdiction_ctj')->nullable();
            $table->text('jurisdiction_stj')->nullable();
            $table->string('aggregate_turnover')->nullable();
            $table->string('aggregate_turnover_fy')->nullable();
            $table->string('percentage_tax_paid_cash')->nullable();
            $table->string('einvoice_status')->nullable();
            $table->json('activity_codes_json')->nullable();
            $table->json('gstin_hsn_codes')->nullable();
            $table->json('gstin_sac_code')->nullable();
            $table->json('members_json')->nullable();
            $table->json('filing_status_json')->nullable();
            $table->json('filing_gaps_json')->nullable();
            $table->json('goods_services_json')->nullable();
            $table->integer('total_months_available')->nullable();
            $table->integer('gstr1_filed_months')->nullable();
            $table->integer('gstr3b_filed_months')->nullable();
            $table->integer('delayed_filings')->nullable();
            $table->string('bank_validation_status')->nullable();
            $table->integer('bank_count')->nullable();
            $table->json('banks_json')->nullable();
            $table->json('metadata_json')->nullable();
            $table->timestamps();
            $table->engine = 'InnoDB';
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gst_details');
    }
};
