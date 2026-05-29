<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_invoice_lifecycle', function (Blueprint $table) {

            $table->bigIncrements('lifecycle_id');

            // FK → purchase_invoices.purchase_invoice_id
            $table->unsignedBigInteger('purchase_invoice_id');

            $table->string('status_tag', 50);

            $table->enum('action_by', [
                'BUYER',
                'SYSTEM',
                'ADMIN'
            ]);

            $table->text('remarks')->nullable();

            $table->json('metadata')->nullable();

            $table->dateTime('created_at');

            /*
            |--------------------------------------------------------------------------
            | Foreign key constraint
            |--------------------------------------------------------------------------
            */

            $table->foreign('purchase_invoice_id')
                ->references('purchase_invoice_id')
                ->on('purchase_invoices')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_invoice_lifecycle');
    }
};
