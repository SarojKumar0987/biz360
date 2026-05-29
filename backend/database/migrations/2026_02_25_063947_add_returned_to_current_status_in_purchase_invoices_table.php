<?php
use Illuminate\Support\Facades\DB;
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
        Schema::table('purchase_invoices', function (Blueprint $table) {
            DB::statement("ALTER TABLE purchase_invoices MODIFY current_status ENUM('DRAFT', 'RECEIVED', 'ACCEPTED', 'REJECTED', 'CANCELLED','RETURNED') NOT NULL DEFAULT 'DRAFT'");
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('purchase_invoices', function (Blueprint $table) {
            DB::statement("ALTER TABLE purchase_invoices MODIFY current_status ENUM('DRAFT', 'RECEIVED', 'ACCEPTED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT'");
            //
        });
    }
};
