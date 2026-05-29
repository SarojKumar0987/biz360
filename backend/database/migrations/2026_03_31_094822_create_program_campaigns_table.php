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
       Schema::create('program_campaigns', function (Blueprint $table) {

            $table->char('campaign_id', 36)->primary();

            $table->char('program_id', 36)->index();

            $table->string('campaign_name', 150);

            $table->enum('campaign_type', ['DISCOUNT', 'CASHBACK', 'VOLUME'])->index();

            $table->enum('target_audience', ['BUYER', 'SELLER', 'BOTH']);

            $table->date('start_date')->index();
            $table->date('end_date');

            $table->decimal('discount_percentage', 5, 2)->nullable();
            $table->decimal('max_discount', 15, 2)->nullable();
            $table->decimal('min_invoice_value', 15, 2)->nullable();
            $table->decimal('min_volume', 15, 2)->nullable();
            $table->decimal('reward_value', 15, 2)->nullable();

            $table->decimal('total_budget', 15, 2)->nullable();
            $table->decimal('utilized_budget', 15, 2)->default(0);

            $table->json('eligibility')->nullable();
            $table->json('rules_json')->nullable();
            $table->json('media')->nullable();

            $table->enum('status', ['DRAFT', 'ACTIVE', 'INACTIVE'])->index();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('program_campaigns');
    }
};
