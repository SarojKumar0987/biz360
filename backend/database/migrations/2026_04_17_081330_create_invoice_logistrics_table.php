<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('invoice_logistics_details', function (Blueprint $table) {
            $table->uuid('id')->primary();
            
            // 1-to-1 relationship with the sales_invoices table
            $table->uuid('invoice_id')->unique(); 
            
            // Core Delivery Info
            $table->string('delivery_type', 50)->comment('OTC, TRANSPORTER, BUS, RAIL, COURIER, OTHER');
            $table->string('transporter_name', 100)->nullable();
            $table->string('transporter_gstin', 15)->nullable()->comment('Future proofing for E-way bill');
            $table->string('vehicle_number', 20)->nullable();
            
            // Tracking
            $table->string('lr_number', 50)->nullable()->comment('Lorry Receipt for transporters');
            $table->string('tracking_number', 50)->nullable()->comment('AWB or Courier tracking');
            
            // Logistics Timeline & Distance
            $table->date('dispatch_date')->nullable();
            $table->date('expected_delivery_date')->nullable();
            $table->integer('distance_km')->nullable()->comment('Future proofing for E-way bill validation');

            // Extras
            $table->string('status', 30)->default('PENDING')->comment('PENDING, DISPATCHED, DELIVERED');
            $table->text('delivery_notes')->nullable();

            $table->timestamps();

            // Strict Foreign Key Constraint connecting to your SalesInvoice model
            $table->foreign('invoice_id')
                  ->references('invoice_id')
                  ->on('sales_invoices')
                  ->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('invoice_logistics_details');
    }
};