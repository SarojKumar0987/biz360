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
         Schema::create('program_metrics', function (Blueprint $table) {

            $table->char('metric_id', 36)->primary();

            $table->char('program_id', 36)->index();
            $table->char('business_id', 36)->index();

            $table->decimal('total_invoice_volume', 15, 2)->default(0);
            $table->decimal('financing_utilized', 15, 2)->default(0);
            $table->decimal('incentive_earned', 15, 2)->default(0);

            $table->timestamp('last_invoice_at')->nullable();
            $table->timestamp('last_updated')->nullable();

            $table->timestamps();

            $table->unique(['program_id', 'business_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('program_metrics');
    }
};
