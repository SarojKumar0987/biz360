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
        Schema::create('notification', function (Blueprint $table) {
            $table->uuid('notification_id')->primary();
            $table->foreignUuid('business_id')->constrained('business_profiles', 'business_id')->onDelete('cascade');
            $table->string('event_type', 100);
            $table->enum('entity_type', ['SALES_INVOICE', 'PURCHASE_INVOICE', 'PAYMENT', 'RECEIPT', 'FINANCING']);
            $table->uuid('entity_id');
            $table->string('icon', 100);
            $table->string('title', 255);
            $table->text('description');
            $table->enum('channel', ['IN_APP', 'EMAIL', 'WHATSAPP']);
            $table->boolean('is_read')->default(false);
            $table->dateTime('read_at')->nullable();
            $table->dateTime('triggered_at');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
