<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sales_invoices', function (Blueprint $table) {
            // Drop old column
            $table->dropColumn('financing_lender_id');
        });

        Schema::table('sales_invoices', function (Blueprint $table) {
            // Add as UUID + FK
            $table->foreignUuid('financing_lender_id')
                ->nullable()
                ->after('current_status')
                ->constrained('lenders_profiles', 'lender_id')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('sales_invoices', function (Blueprint $table) {
            $table->dropForeign(['financing_lender_id']);
            $table->dropColumn('financing_lender_id');
        });

        Schema::table('sales_invoices', function (Blueprint $table) {
            $table->unsignedBigInteger('financing_lender_id')->nullable()->after('current_status');
        });
    }
};
