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
        Schema::create('program_memberships', function (Blueprint $table) {
           $table->char('membership_id', 36)->primary();

            $table->char('program_id', 36);
            $table->char('business_id', 36);

            $table->enum('status', ['PENDING', 'ACTIVE', 'REJECTED', 'REMOVED']);
            $table->enum('role', ['MEMBER', 'ANCHOR']);
            $table->enum('joined_via', ['REQUEST', 'INVITE', 'SYSTEM']);

            $table->timestamp('joined_at')->nullable();

            $table->char('approved_by', 36)->nullable();
            $table->timestamp('approved_at')->nullable();

            $table->string('rejection_reason', 255)->nullable();

            $table->timestamp('created_at')->nullable();

            // Indexes
            $table->index('program_id');
            $table->index('business_id');
            $table->index('status');

            // Optional Foreign Keys (if tables exist)
            // $table->foreign('program_id')->references('id')->on('programs')->onDelete('cascade');
            // $table->foreign('business_id')->references('id')->on('businesses')->onDelete('cascade');

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('program_memberships');
    }
};
