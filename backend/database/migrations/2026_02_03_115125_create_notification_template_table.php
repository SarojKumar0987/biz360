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
        Schema::create('notification_template', function (Blueprint $table) {
            $table->uuid('template_id')->primary();
            $table->string('event_type', 100)->unique();
            $table->enum('channel', ['IN_APP', 'EMAIL', 'WHATSAPP']);
            $table->string('icon')->nullable();
            $table->string('subject', 255)->nullable();
            $table->text('template_body');
            $table->json('variables')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notification_templates');
    }
};
