<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('consents', function (Blueprint $table) {
            $table->uuid('consent_id')->primary();
            $table->foreignUuid('business_id')->constrained('business_profiles', 'business_id')->onDelete('cascade');
            $table->string('aa_vendor', 50);
            $table->enum('consent_type', ['onetime', 'periodic']);
            $table->string('digitap_txn_id', 120)->nullable();
            $table->enum('status', ['pending', 'approved', 'rejected', 'expired'])->default('pending');
            $table->dateTime('valid_from')->nullable();
            $table->dateTime('valid_to')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consents');
    }
};
