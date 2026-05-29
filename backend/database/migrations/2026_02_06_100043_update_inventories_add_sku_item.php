<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('inventories', function (Blueprint $table) {
            // Drop old columns if they exist
            if (Schema::hasColumn('inventories', 'item_skus')) {
                $table->dropColumn('item_skus');
            }
            if (Schema::hasColumn('inventories', 'item_sku')) {
                $table->dropColumn('item_sku');
            }

            // Add new column
            $table->string('sku_item', 100)->nullable()->after('item_name')->unique();
        });

        // Populate sku_item for existing rows
        DB::table('inventories')->whereNull('sku_item')->get()->each(function ($row) {
            DB::table('inventories')
                ->where('inventory_id', $row->inventory_id)
                ->update([
                    'sku_item' => 'SKU-' . strtoupper(Str::random(8))
                ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('inventories', function (Blueprint $table) {
            // Drop the new column
            $table->dropColumn('sku_item');

            // Re-add the old columns
            $table->string('item_skus', 100)->nullable()->after('item_name');
            $table->string('item_sku', 100)->nullable()->after('item_skus');
        });
    }
};
