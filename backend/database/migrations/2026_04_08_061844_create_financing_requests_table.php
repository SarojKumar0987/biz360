<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financing_requests', function (Blueprint $table) {
            $table->uuid('request_id')->primary();
            
            // Foreign Keys (matching char(36) in your sales_invoices)
            $table->uuid('invoice_id')->index();
            $table->uuid('business_id')->index();
            
            // Decimal matched to your existing decimal(14,2) structure
            $table->decimal('requested_amount', 14, 2);
            
            // Status Enum (nullable with default null as requested)
            $table->enum('request_status', [
                'requested', 
                'processing', 
                'reject', 
                'approved', 
                'cancelled', 
                'disbursed'
            ])->nullable()->default(null)->index();
            
            // Admin & Audit Trail
            $table->uuid('processed_by_id')->nullable(); 
            $table->text('admin_remarks')->nullable();
            $table->timestamp('processed_at')->nullable();
            $table->json('metadata')->nullable(); 
            
            $table->timestamps();
            $table->softDeletes(); 

            // Constraint
            $table->foreign('invoice_id')->references('invoice_id')->on('sales_invoices')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('financing_requests');
    }
};