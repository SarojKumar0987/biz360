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
        Schema::create('master_hsn_sac', function (Blueprint $table) {
            $table->id('hsn_sac_id');
            $table->string('hsn_sac', 10)->unique();
            $table->string('sector', 50);
            $table->string('category', 50);
            $table->text('detailed_description');
            $table->json('supported_gst_rates');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('master_hsn_sac');
    }
};
