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
        Schema::create('invoice_preferences', function (Blueprint $table) {
            $table->uuid('invoice_preference_id')->primary();
            $table->foreignUuid('business_id')->constrained('business_profiles', 'business_id')->onDelete('cascade');
            $table->string('business_name')->nullable();
            $table->string('gstin', 15)->nullable();
            $table->string('place_of_supply', 50)->nullable();
            $table->string('business_contact', 20)->nullable();
            $table->string('business_email')->nullable();
            $table->text('business_address')->nullable();
            $table->string('business_logo')->nullable();
            $table->string('invoice_prefix', 20)->nullable();
            $table->unsignedBigInteger('invoice_number')->default(1);
            $table->boolean('increment_invoice')->default(true);
            $table->integer('credit_period')->default(0);
            $table->boolean('calculate_due_date')->default(true);
            $table->boolean('backdated_invoice')->default(false);
            $table->tinyInteger('invoice_template')->default(1);
            $table->string('paper_size', 20)->default('A4');
            $table->boolean('qr_code')->default(false);
            $table->boolean('eway_bill')->default(false);
            $table->boolean('e_invoice')->default(false);
            $table->boolean('tally_sync_enabled')->default(false);
            $table->json('hsn_sac')->nullable();
            $table->json('bank_details')->nullable();
            $table->boolean('show_bank_details')->default(true);
            $table->string('payment_label')->nullable();
            $table->text('terms_conditions')->nullable();
            $table->text('invoice_notes')->nullable();
            $table->string('signatory_name')->nullable();
            $table->boolean('show_signatory_name')->default(true);
            $table->boolean('show_signatory_sign')->default(false);
            $table->string('signatory_sign')->nullable();
            $table->timestamps();

            $table->unique('business_id');
            $table->unique(['business_id', 'invoice_number']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoice_preferences');
    }
};
