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
       Schema::create('program_invites', function (Blueprint $table) {

            $table->char('invite_id', 36)->primary();

            $table->char('program_id', 36)->index();

            $table->string('token', 120)->unique();

            $table->char('created_by', 36);

            $table->dateTime('expiry_date')->nullable()->index();

            $table->integer('max_usage')->nullable();
            $table->integer('used_count')->default(0);

            $table->boolean('auto_approve')->default(0);

            $table->enum('status', ['ACTIVE', 'EXPIRED', 'DISABLED'])->index();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('program_invites');
    }
};
