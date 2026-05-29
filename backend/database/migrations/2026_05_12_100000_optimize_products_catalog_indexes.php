<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        /*
        |--------------------------------------------------------------------------
        | DROP OLD REDUNDANT INDEXES (SAFE)
        |--------------------------------------------------------------------------
        */

        $this->dropIndex('products_catalog', 'products_catalog_status_index');
        $this->dropIndex('products_catalog', 'products_catalog_approval_status_index');
        $this->dropIndex('products_catalog', 'products_catalog_is_featured_index');
        $this->dropIndex('products_catalog', 'products_catalog_is_verified_index');
        $this->dropIndex('products_catalog', 'products_catalog_search_rank_index');
        $this->dropIndex('products_catalog', 'products_catalog_published_at_index');

        /*
        |--------------------------------------------------------------------------
        | CREATE ONLY ENTERPRISE INDEXES
        |--------------------------------------------------------------------------
        */

        $this->createIndex('products_catalog', ['business_id','status'], 'idx_business_status');

        $this->createIndex('products_catalog', ['industry_id','category_id','subcategory_id'], 'idx_hierarchy');

        $this->createIndex('products_catalog', ['status','approval_status'], 'idx_status_approval');
    }

    /*
    |--------------------------------------------------------------------------
    | SAFE CREATE INDEX
    |--------------------------------------------------------------------------
    */
    private function createIndex($table, $columns, $name): void
    {
        if (!$this->indexExists($table, $name)) {
            Schema::table($table, function (Blueprint $table) use ($columns, $name) {
                $table->index($columns, $name);
            });
        }
    }

    /*
    |--------------------------------------------------------------------------
    | SAFE DROP INDEX
    |--------------------------------------------------------------------------
    */
    private function dropIndex(string $table, string $index): void
    {
        try {
            DB::statement("ALTER TABLE `$table` DROP INDEX `$index`");
        } catch (\Throwable $e) {
            // ignore if not exists
        }
    }

    /*
    |--------------------------------------------------------------------------
    | CHECK INDEX EXISTS
    |--------------------------------------------------------------------------
    */
    private function indexExists(string $table, string $index): bool
    {
        $result = DB::select("
            SELECT COUNT(1) as cnt
            FROM information_schema.statistics
            WHERE table_schema = DATABASE()
            AND table_name = ?
            AND index_name = ?
        ", [$table, $index]);

        return ($result[0]->cnt ?? 0) > 0;
    }

    public function down(): void
    {
        // safe MVP rollback (no destructive reversal)
    }
};