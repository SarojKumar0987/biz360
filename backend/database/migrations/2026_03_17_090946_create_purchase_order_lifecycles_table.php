<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_order_lifecycles', function (Blueprint $table) {

            $table->uuid('lifecycle_id')->primary();

            $table->uuid('purchase_order_id');

            $table->string('status_tag', 50);

            $table->enum('action_by', ['BUYER', 'SELLER', 'SYSTEM', 'ADMIN']);
            $table->uuid('action_by_id')->nullable();

            $table->text('remarks')->nullable();
            $table->json('metadata')->nullable();

            $table->dateTime('created_at');

            // Foreign Key
            $table->foreign('purchase_order_id')
                ->references('purchase_order_id')
                ->on('purchase_orders')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_order_lifecycles');
    }
};
