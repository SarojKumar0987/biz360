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
        Schema::create('sales_invoice_lifecycles', function (Blueprint $table) {
            $table->uuid('lifecycle_id')->primary();
            $table->foreignUuid('invoice_id')->constrained('sales_invoices', 'invoice_id')->cascadeOnDelete();
            $table->string('status_tag', 50);
            $table->enum('action_by', ['SELLER', 'BUYER', 'SYSTEM', 'ADMIN']);
            $table->uuid('action_by_id')->nullable();
            $table->text('remarks')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sales_invoice_lifecycles');
    }
};
