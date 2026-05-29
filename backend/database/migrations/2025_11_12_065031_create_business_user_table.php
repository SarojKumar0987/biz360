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
        Schema::create('business_user', function (Blueprint $table) {
            $table->uuid('user_id')->primary();
            $table->string('name', 150)->nullable();
            $table->string('user_name', 150)->unique()->nullable();
            $table->string('email', 100)->unique()->nullable();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('mobile', 15)->unique()->nullable();
            $table->string('password')->nullable();
            $table->enum('status', ['active', 'inactive', 'pending'])->default('pending');
            $table->tinyInteger('is_enabled_2fa')->default(0)->comment('0: null, 1: true, 2: false');
            $table->string('pin_hash', 255)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('business_user');
    }
};
