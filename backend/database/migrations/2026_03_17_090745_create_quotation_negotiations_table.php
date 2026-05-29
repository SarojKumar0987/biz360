<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotation_negotiations', function (Blueprint $table) {

            $table->uuid('negotiation_id')->primary();

            $table->uuid('quotation_id');

            $table->integer('negotiation_round');

            $table->enum('proposed_by', ['BUYER', 'SELLER']);

            $table->decimal('proposed_total_amount', 14, 2)->nullable();

            $table->text('remarks')->nullable();

            $table->enum('negotiation_status', ['OPEN', 'ACCEPTED', 'REJECTED']);

            $table->uuid('created_by_user_id')->nullable();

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
        Schema::dropIfExists('quotation_negotiations');
    }
};
