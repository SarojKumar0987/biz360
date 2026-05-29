<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('purchase_invoice_items', function (Blueprint $table) {

            // make nullable
            $table->uuid('inventory_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('purchase_invoice_items', function (Blueprint $table) {

            // revert back if needed
            $table->uuid('inventory_id')->nullable(false)->change();
        });
    }
};
