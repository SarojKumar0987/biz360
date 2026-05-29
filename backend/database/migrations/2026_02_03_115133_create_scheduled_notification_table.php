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
        Schema::create('scheduled_notification', function (Blueprint $table) {
            $table->uuid('schedule_id')->primary();
            $table->foreignUuid('business_id')->constrained('business_profiles', 'business_id')->onDelete('cascade');
            $table->string('event_type', 100);
            $table->enum('entity_type', ['SALES_INVOICE', 'PURCHASE_INVOICE', 'PAYMENT', 'RECEIPT', 'FINANCING']);
            $table->uuid('entity_id');
            $table->dateTime('trigger_at');
            $table->enum('channel', ['IN_APP', 'EMAIL', 'WHATSAPP']);
            $table->enum('status', ['PENDING', 'SENT', 'FAILED'])->default('PENDING');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('scheduled_notifications');
    }
};
