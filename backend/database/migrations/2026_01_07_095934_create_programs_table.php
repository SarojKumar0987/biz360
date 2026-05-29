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
        Schema::create('programs', function (Blueprint $table) {

            $table->uuid('program_id')->primary();
            $table->foreignUuid('admin_id')->constrained('admin_users', 'admin_id');
            $table->string('program_code', 50)->unique();
            $table->string('program_name', 150);
            $table->enum('program_type', ['MARKETPLACE', 'FINANCE', 'SUPPLY', 'CUSTOM']);
            $table->string('custom_program_type', 100)->nullable();
            $table->boolean('is_default_marketplace');
            $table->enum('visibility', ['PUBLIC', 'PRIVATE']);
            $table->text('program_description');
            $table->string('program_logo')->nullable();
            $table->enum('program_status', ['ACTIVE', 'PAUSED', 'CLOSED']);
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->string('anchor_assignment', 150)->nullable();
            $table->integer('max_members')->nullable();
            $table->json('program_highlights')->nullable();
            $table->text('terms_conditions')->nullable();
            $table->json('lenders')->nullable();
            $table->boolean('supports_invoice_financing');
            $table->boolean('auto_finance_on_invoice');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('programs');
    }
};
