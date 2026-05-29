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
        Schema::create('products_catalog', function (Blueprint $table) {

            $table->uuid('id')->primary();

            // Business Relation
            $table->uuid('business_id');

            // Basic Information
            $table->string('name');
            $table->text('description')->nullable();

            $table->enum('item_type', ['goods', 'service']);

            $table->string('category', 100);
            $table->string('subcategory', 100)->nullable();

            // Product Identification
            $table->string('sku', 100)->nullable();
            $table->string('barcode', 100)->nullable();

            // Unit Details
            $table->string('unit', 50);
            $table->decimal('unit_value', 10, 2)->default(1);

            $table->boolean('allow_decimal_qty')->default(false);

            // Pricing
            $table->decimal('min_price', 10, 2);

            $table->decimal('max_price', 10, 2)->nullable();

            $table->enum('price_type', [
                'fixed',
                'starting_from',
                'negotiable',
                'rfq'
            ]);

            $table->boolean('display_price')->default(true);

            $table->decimal('default_discount_percentage', 5, 2)->default(0);

            // GST & Tax
            $table->decimal('gst_percentage', 5, 2);

            $table->enum('tax_type', [
                'taxable',
                'exempt',
                'nil_rated',
                'zero_rated'
            ]);

            $table->boolean('is_taxable')->default(true);

            $table->string('hsn_code', 50)->nullable();
            $table->string('sac_code', 50)->nullable();

            $table->decimal('cess_percentage', 5, 2)->default(0);

            $table->boolean('price_includes_tax')->default(false);

            $table->string('currency', 10)->default('INR');

            // Inventory
            $table->integer('stock_quantity')->default(0);

            $table->integer('moq')->default(1);

            $table->integer('max_order_qty')->nullable();

            // Business Rules
            $table->boolean('is_negotiable')->default(false);

            $table->boolean('is_active')->default(true);

            // Media
            $table->string('primary_image');

            $table->json('secondary_media')->nullable();

            // Extra Data
            $table->json('attributes')->nullable();

            $table->string('tags')->nullable();

            $table->integer('sort_order')->default(0);

            // Status
            $table->enum('status', [
                'active',
                'inactive'
            ])->default('active');

            $table->enum('approval_status', [
                'pending',
                'approved',
                'rejected'
            ])->default('pending');

            // Timestamps
            $table->timestamps();

            $table->softDeletes();

            // Optional Foreign Key
            // $table->foreign('business_id')
            //     ->references('id')
            //     ->on('business_profiles')
            //     ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products_catalog');
    }
};