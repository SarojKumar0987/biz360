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
        Schema::table('sales_invoices', function (Blueprint $table) {
            $table->string('easebuzz_invoice_id', 100)->nullable()->after('program_id')->unique();
            $table->timestamp('easebuzz_synced_at')->nullable()->after('easebuzz_invoice_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sales_invoices', function (Blueprint $table) {
            $table->dropColumn(['easebuzz_invoice_id', 'easebuzz_synced_at']);
        });
    }
};
