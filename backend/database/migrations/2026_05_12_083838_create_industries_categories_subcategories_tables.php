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
        /*
        |--------------------------------------------------------------------------
        | Industries
        |--------------------------------------------------------------------------
        */

        Schema::create('industries', function (Blueprint $table) {

            $table->engine = 'InnoDB';

            $table->uuid('id')->primary();

            $table->string('industry_name', 150);

            $table->string('slug', 180)->unique();

            $table->text('description')->nullable();

            $table->string('icon')->nullable();

            $table->string('banner_image')->nullable();

            $table->boolean('is_active')->default(true);

            $table->integer('sort_order')->default(0);

            $table->timestamps();

            $table->softDeletes();

            /*
            |--------------------------------------------------------------------------
            | Indexes
            |--------------------------------------------------------------------------
            */

            $table->index('industry_name');

            $table->index('is_active');

            $table->index('sort_order');
        });

        /*
        |--------------------------------------------------------------------------
        | Product Categories
        |--------------------------------------------------------------------------
        */

        Schema::create('product_categories', function (Blueprint $table) {

            $table->engine = 'InnoDB';

            $table->uuid('id')->primary();

            $table->uuid('industry_id');

            $table->string('category_name', 150);

            $table->string('slug', 180)->unique();

            $table->text('description')->nullable();

            $table->string('icon_image')->nullable();

            $table->boolean('is_active')->default(true);

            $table->integer('sort_order')->default(0);

            $table->timestamps();

            $table->softDeletes();

            /*
            |--------------------------------------------------------------------------
            | Foreign Keys
            |--------------------------------------------------------------------------
            */

            $table->foreign('industry_id')
                ->references('id')
                ->on('industries')
                ->cascadeOnDelete();

            /*
            |--------------------------------------------------------------------------
            | Indexes
            |--------------------------------------------------------------------------
            */

            $table->index('industry_id');

            $table->index('category_name');

            $table->index('is_active');

            $table->index('sort_order');
        });

        /*
        |--------------------------------------------------------------------------
        | Product Subcategories
        |--------------------------------------------------------------------------
        */

        Schema::create('product_subcategories', function (Blueprint $table) {

            $table->engine = 'InnoDB';

            $table->uuid('id')->primary();

            $table->uuid('category_id');

            $table->string('subcategory_name', 150);

            $table->string('slug', 180)->unique();

            $table->text('description')->nullable();

            $table->string('icon_image')->nullable();

            $table->boolean('is_active')->default(true);

            $table->integer('sort_order')->default(0);

            $table->timestamps();

            $table->softDeletes();

            /*
            |--------------------------------------------------------------------------
            | Foreign Keys
            |--------------------------------------------------------------------------
            */

            $table->foreign('category_id')
                ->references('id')
                ->on('product_categories')
                ->cascadeOnDelete();

            /*
            |--------------------------------------------------------------------------
            | Indexes
            |--------------------------------------------------------------------------
            */

            $table->index('category_id');

            $table->index('subcategory_name');

            $table->index('is_active');

            $table->index('sort_order');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_subcategories');

        Schema::dropIfExists('product_categories');

        Schema::dropIfExists('industries');
    }
};