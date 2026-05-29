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
        Schema::create('business_page_details', function (Blueprint $table) {

            $table->uuid('id')->primary();

            // Business Relation
            $table->uuid('business_id');

            // Public Profile
            $table->string('slug')->unique();

            // Branding
            $table->string('tagline')->nullable();
            $table->string('cover_image')->nullable();

            // Business Information
            $table->text('about_us')->nullable();

            $table->integer('year_established')->nullable();

            $table->string('team_size', 50)->nullable();

            $table->string('website_url')->nullable();

            // Social & Industries
            $table->json('social_links')->nullable();

            $table->json('industries_served')->nullable();

            $table->json('services_offered')->nullable();

            // Profile Content
            $table->json('business_highlights')->nullable();

            $table->json('certifications')->nullable();

            $table->json('key_clients')->nullable();

            $table->json('gallery_images')->nullable();

            // Operations
            $table->string('response_time', 50)->nullable();

            $table->string('payment_terms')->nullable();

            $table->boolean('credit_support')->default(false);

            // Verification
            $table->boolean('gst_verified')->default(false);

            $table->boolean('bank_verified')->default(false);

            // Location
            $table->string('location_summary')->nullable();

            // Features
            $table->boolean('enable_enquiry')->default(true);

            $table->boolean('enable_whatsapp')->default(false);

            $table->string('whatsapp_number', 20)->nullable();

            $table->boolean('show_catalog')->default(true);

            $table->integer('featured_products_limit')->default(6);

            // Branding
            $table->string('theme_color', 20)->nullable();

            // Status
            $table->enum('status', [
                'active',
                'inactive'
            ])->default('active');

            // Timestamps
            $table->timestamps();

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
        Schema::dropIfExists('business_page_details');
    }
};