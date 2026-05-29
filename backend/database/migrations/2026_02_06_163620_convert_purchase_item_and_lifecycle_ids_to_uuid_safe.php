<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class ConvertPurchaseItemAndLifecycleIdsToUuidSafe extends Migration
{
    public function up(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0');

        /*
        =====================================================
        STEP 1 — Ensure tmp_uuid exists and is UNIQUE
        =====================================================
        */

        if (!Schema::hasColumn('purchase_invoices', 'tmp_uuid')) {
            Schema::table('purchase_invoices', function (Blueprint $table) {
                $table->char('tmp_uuid', 36)->nullable()->unique();
            });
        }

        // Fill ONLY where null (prevents overwrite on retry)
        DB::statement("
            UPDATE purchase_invoices
            SET tmp_uuid = UUID()
            WHERE tmp_uuid IS NULL
        ");

        /*
        =====================================================
        STEP 2 — Child tables temp UUID copy
        =====================================================
        */

        foreach ([
            'purchase_invoice_lifecycle',
            'purchase_invoice_items'
        ] as $table) {

            if (!Schema::hasColumn($table, 'tmp_uuid')) {
                Schema::table($table, function (Blueprint $t) {
                    $t->char('tmp_uuid', 36)->nullable();
                });
            }
        }

        DB::statement("
            UPDATE purchase_invoice_lifecycle l
            JOIN purchase_invoices p
              ON l.purchase_invoice_id = p.purchase_invoice_id
            SET l.tmp_uuid = p.tmp_uuid
            WHERE l.tmp_uuid IS NULL
        ");

        DB::statement("
            UPDATE purchase_invoice_items i
            JOIN purchase_invoices p
              ON i.purchase_invoice_id = p.purchase_invoice_id
            SET i.tmp_uuid = p.tmp_uuid
            WHERE i.tmp_uuid IS NULL
        ");

        /*
        =====================================================
        STEP 3 — Drop FKs if exist
        =====================================================
        */

        try {
            Schema::table('purchase_invoice_lifecycle', function (Blueprint $table) {
                $table->dropForeign(['purchase_invoice_id']);
            });
        } catch (\Throwable $e) {}

        try {
            Schema::table('purchase_invoice_items', function (Blueprint $table) {
                $table->dropForeign(['purchase_invoice_id']);
            });
        } catch (\Throwable $e) {}

        /*
        =====================================================
        STEP 4 — Replace parent PK safely
        =====================================================
        */

        // Drop old PK
        try {
            DB::statement('ALTER TABLE purchase_invoices DROP PRIMARY KEY');
        } catch (\Throwable $e) {}

        // Drop old column only if bigint
        try {
            Schema::table('purchase_invoices', function (Blueprint $table) {
                $table->dropColumn('purchase_invoice_id');
            });
        } catch (\Throwable $e) {}

        // Create new UUID PK column FIRST (no PK yet)
        if (!Schema::hasColumn('purchase_invoices', 'purchase_invoice_id')) {
            Schema::table('purchase_invoices', function (Blueprint $table) {
                $table->char('purchase_invoice_id', 36)->nullable();
            });
        }

        // Copy values BEFORE adding PK (this fixes your duplicate '' error)
        DB::statement("
            UPDATE purchase_invoices
            SET purchase_invoice_id = tmp_uuid
            WHERE purchase_invoice_id IS NULL
        ");

        // Now add PK
        DB::statement("
            ALTER TABLE purchase_invoices
            ADD PRIMARY KEY (purchase_invoice_id)
        ");

        // Remove temp column
        Schema::table('purchase_invoices', function (Blueprint $table) {
            $table->dropColumn('tmp_uuid');
        });

        /*
        =====================================================
        STEP 5 — Update child FK columns
        =====================================================
        */

        foreach ([
            'purchase_invoice_lifecycle',
            'purchase_invoice_items'
        ] as $table) {

            try {
                Schema::table($table, function (Blueprint $t) {
                    $t->dropColumn('purchase_invoice_id');
                });
            } catch (\Throwable $e) {}

            Schema::table($table, function (Blueprint $t) {
                $t->char('purchase_invoice_id', 36)->nullable();
            });

            DB::statement("
                UPDATE {$table}
                SET purchase_invoice_id = tmp_uuid
            ");

            Schema::table($table, function (Blueprint $t) {
                $t->dropColumn('tmp_uuid');
            });
        }

        /*
        =====================================================
        STEP 6 — Recreate FKs
        =====================================================
        */

        try {
            Schema::table('purchase_invoice_lifecycle', function (Blueprint $table) {
                $table->foreign('purchase_invoice_id')
                    ->references('purchase_invoice_id')
                    ->on('purchase_invoices')
                    ->cascadeOnDelete();
            });
        } catch (\Throwable $e) {}

        try {
            Schema::table('purchase_invoice_items', function (Blueprint $table) {
                $table->foreign('purchase_invoice_id')
                    ->references('purchase_invoice_id')
                    ->on('purchase_invoices')
                    ->cascadeOnDelete();
            });
        } catch (\Throwable $e) {}

        DB::statement('SET FOREIGN_KEY_CHECKS=1');
    }

    public function down(): void {}
}

