<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private function indexExists(string $table, string $indexName): bool
    {
        $result = DB::select("
            SELECT COUNT(1) as cnt
            FROM information_schema.statistics
            WHERE table_schema = DATABASE()
            AND table_name = ?
            AND index_name = ?
        ", [$table, $indexName]);

        return $result[0]->cnt > 0;
    }

    public function up(): void
    {
        /*
        |--------------------------------------------------------------------------
        | CORE STRUCTURE
        |--------------------------------------------------------------------------
        */

        Schema::table('products_catalog', function (Blueprint $table) {

            if (!Schema::hasColumn('products_catalog', 'industry_id')) {
                $table->uuid('industry_id')->nullable();
            }

            if (!Schema::hasColumn('products_catalog', 'category_id')) {
                $table->uuid('category_id')->nullable();
            }

            if (!Schema::hasColumn('products_catalog', 'subcategory_id')) {
                $table->uuid('subcategory_id')->nullable();
            }
        });

        /*
        |--------------------------------------------------------------------------
        | SEARCH + SEO FIELDS
        |--------------------------------------------------------------------------
        */

        Schema::table('products_catalog', function (Blueprint $table) {

            if (!Schema::hasColumn('products_catalog', 'slug')) {
                $table->string('slug')->nullable();
            }

            if (!Schema::hasColumn('products_catalog', 'search_tags')) {
                $table->json('search_tags')->nullable();
            }

            if (!Schema::hasColumn('products_catalog', 'search_keywords')) {
                $table->json('search_keywords')->nullable();
            }

            if (!Schema::hasColumn('products_catalog', 'search_synonyms')) {
                $table->json('search_synonyms')->nullable();
            }
        });

        /*
        |--------------------------------------------------------------------------
        | ATTRIBUTES (B2B CORE FILTERING)
        |--------------------------------------------------------------------------
        */

        Schema::table('products_catalog', function (Blueprint $table) {

            if (!Schema::hasColumn('products_catalog', 'attributes')) {
                $table->json('attributes')->nullable();
            }
        });

        /*
        |--------------------------------------------------------------------------
        | INDEXES (SAFE GUARD - NO DUPLICATION)
        |--------------------------------------------------------------------------
        */

        if (!$this->indexExists('products_catalog', 'idx_business_status')) {
            Schema::table('products_catalog', function (Blueprint $table) {
                $table->index(['business_id','status'], 'idx_business_status');
            });
        }

        if (!$this->indexExists('products_catalog', 'idx_hierarchy')) {
            Schema::table('products_catalog', function (Blueprint $table) {
                $table->index(['industry_id','category_id','subcategory_id'], 'idx_hierarchy');
            });
        }

        if (!$this->indexExists('products_catalog', 'idx_status_approval')) {
            Schema::table('products_catalog', function (Blueprint $table) {
                $table->index(['status','approval_status'], 'idx_status_approval');
            });
        }

        if (!$this->indexExists('products_catalog', 'idx_search_core')) {
            Schema::table('products_catalog', function (Blueprint $table) {
                $table->index(['industry_id','category_id','status'], 'idx_search_core');
            });
        }
    }

    public function down(): void
    {
        // safe MVP rollback
    }
};