<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotation_lifecycles', function (Blueprint $table) {

            $table->uuid('lifecycle_id')->primary();

            $table->uuid('quotation_id');

            $table->string('status_tag', 50);

            $table->enum('action_by', ['SELLER', 'BUYER', 'SYSTEM', 'ADMIN']);
            $table->uuid('action_by_id')->nullable();

            $table->text('remarks')->nullable();
            $table->json('metadata')->nullable();

            $table->dateTime('created_at');

            // Foreign Key
            $table->foreign('quotation_id')
                ->references('quotation_id')
                ->on('quotations')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotation_lifecycles');
    }
};
