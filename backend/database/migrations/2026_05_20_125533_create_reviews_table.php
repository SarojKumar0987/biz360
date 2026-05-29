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
        Schema::create('reviews', function (Blueprint $table) {
            $table->uuid('review_id')->primary();
            $table->foreignUuid('buyer_business_id')->constrained('business_profiles', 'business_id')->onDelete('cascade');
            $table->foreignUuid('seller_business_id')->constrained('business_profiles', 'business_id')->onDelete('cascade');
            $table->foreignUuid('product_id')->nullable()->constrained('products_catalog', 'id')->onDelete('cascade');
            $table->tinyInteger('rating')->comment('1 to 5 stars');
            $table->text('description')->nullable();
            $table->enum('verification_status', ['verified', 'not_verified'])->default('not_verified');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
