<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Drop old table if it exists
        Schema::dropIfExists('account_aggregator_report');
        // Create new table
        Schema::create('account_aggregator_report', function (Blueprint $table) {
            $table->uuid('report_id')->primary();
            $table->foreignUuid('business_id')->constrained('business_profiles', 'business_id')->onDelete('cascade');
            $table->foreignUuid('consent_id')->constrained('consents', 'consent_id')->onDelete('cascade');
            $table->string('aa_vendor', 50);
            $table->enum('purpose', ['bank', 'gst'])->default('bank');
            $table->enum('fetch_status', ['pending', 'success', 'failed', 'partial'])->default('pending');
            $table->json('call_report_data');
            $table->json('report_data');
            $table->integer('linked_accounts')->default(0);
            $table->timestamp('fetch_date')->nullable();
            $table->timestamp('consent_expiry')->nullable();
            $table->timestamps();
            $table->index(['business_id', 'fetch_status']);
            $table->index('consent_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('account_aggregator_report');
    }
};
