<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        // Step 1: Remove auto increment
        DB::statement("ALTER TABLE purchase_invoice_items MODIFY purchase_invoice_item_id BIGINT NOT NULL");

        // Step 2: Drop primary key
        Schema::table('purchase_invoice_items', function (Blueprint $table) {
            $table->dropPrimary();
        });

        // Step 3: Change column to UUID
        Schema::table('purchase_invoice_items', function (Blueprint $table) {
            $table->uuid('purchase_invoice_item_id')->change();
        });

        // Step 4: Assign UUID to all existing rows
        $rows = DB::table('purchase_invoice_items')->get();

        foreach ($rows as $row) {
            DB::table('purchase_invoice_items')
                ->where('purchase_invoice_item_id', $row->purchase_invoice_item_id)
                ->update([
                    'purchase_invoice_item_id' => (string) Str::uuid()
                ]);
        }

        // Step 5: Re-add primary key
        Schema::table('purchase_invoice_items', function (Blueprint $table) {
            $table->primary('purchase_invoice_item_id');
        });
    }

    public function down(): void
    {
        Schema::table('purchase_invoice_items', function (Blueprint $table) {
            $table->dropPrimary();
        });

        Schema::table('purchase_invoice_items', function (Blueprint $table) {
            $table->bigInteger('purchase_invoice_item_id')->change();
        });

        Schema::table('purchase_invoice_items', function (Blueprint $table) {
            $table->primary('purchase_invoice_item_id');
        });
    }
};
