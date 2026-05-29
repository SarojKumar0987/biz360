<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('purchase_invoice_lifecycle', function (Blueprint $table) {

            // ❌ remove old created_at
            if (Schema::hasColumn('purchase_invoice_lifecycle', 'created_at')) {
                $table->dropColumn('created_at');
            }

            // ✅ add laravel timestamps
            $table->timestamps();

        });
    }

    public function down(): void
    {
        Schema::table('purchase_invoice_lifecycle', function (Blueprint $table) {

            $table->dropTimestamps();

            // restore old column if rollback
            $table->dateTime('created_at');
        });
    }
};
