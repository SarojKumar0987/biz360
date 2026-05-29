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
        // Rename table
        Schema::rename('reviews', 'product_reviews');

        // Rename column
        Schema::table('product_reviews', function (Blueprint $table) {
            $table->renameColumn('review_id', 'product_reviews_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Rename column back
        Schema::table('product_reviews', function (Blueprint $table) {
            $table->renameColumn('product_reviews_id', 'review_id');
        });

        // Rename table back
        Schema::rename('product_reviews', 'reviews');
    }
};
