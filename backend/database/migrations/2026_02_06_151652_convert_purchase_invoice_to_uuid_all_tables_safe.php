<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class ConvertPurchaseInvoiceToUuidAllTablesSafe extends Migration
{
    public function up(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0');

        /*
        ===============================
        STEP 1 — Add tmp_uuid
        ===============================
        */

        if (!Schema::hasColumn('purchase_invoices', 'tmp_uuid')) {
            Schema::table('purchase_invoices', function (Blueprint $table) {
                $table->char('tmp_uuid', 36)->nullable();
            });
        }

        // ALWAYS generate UUID for every row
        DB::statement("UPDATE purchase_invoices SET tmp_uuid = UUID()");

        /*
        ===============================
        STEP 2 — Child tables temp column
        ===============================
        */

        foreach ([
            'purchase_invoice_lifecycle',
            'purchase_invoice_items'
        ] as $tbl) {
            if (!Schema::hasColumn($tbl, 'tmp_uuid')) {
                Schema::table($tbl, function (Blueprint $table) {
                    $table->char('tmp_uuid', 36)->nullable();
                });
            }
        }

        DB::statement("
            UPDATE purchase_invoice_lifecycle l
            JOIN purchase_invoices p
              ON l.purchase_invoice_id = p.purchase_invoice_id
            SET l.tmp_uuid = p.tmp_uuid
        ");

        DB::statement("
            UPDATE purchase_invoice_items i
            JOIN purchase_invoices p
              ON i.purchase_invoice_id = p.purchase_invoice_id
            SET i.tmp_uuid = p.tmp_uuid
        ");

        /*
        ===============================
        STEP 3 — Drop FK safely
        ===============================
        */

        try {
            Schema::table('purchase_invoice_lifecycle', fn($t) => $t->dropForeign(['purchase_invoice_id']));
        } catch (\Throwable $e) {}

        try {
            Schema::table('purchase_invoice_items', fn($t) => $t->dropForeign(['purchase_invoice_id']));
        } catch (\Throwable $e) {}

        /*
        ===============================
        STEP 4 — Replace PK
        ===============================
        */

        try {
            DB::statement('ALTER TABLE purchase_invoices DROP PRIMARY KEY');
        } catch (\Throwable $e) {}

        Schema::table('purchase_invoices', function (Blueprint $table) {
            if (Schema::hasColumn('purchase_invoices', 'purchase_invoice_id')) {
                $table->dropColumn('purchase_invoice_id');
            }
        });

        Schema::table('purchase_invoices', function (Blueprint $table) {
            $table->char('purchase_invoice_id', 36)->nullable(false);
        });

        DB::statement("
            UPDATE purchase_invoices
            SET purchase_invoice_id = tmp_uuid
        ");

        // Ensure no NULL or empty values
        DB::statement("
            UPDATE purchase_invoices
            SET purchase_invoice_id = UUID()
            WHERE purchase_invoice_id IS NULL
               OR purchase_invoice_id = ''
        ");

        DB::statement('ALTER TABLE purchase_invoices ADD PRIMARY KEY (purchase_invoice_id)');

        Schema::table('purchase_invoices', function (Blueprint $table) {
            $table->dropColumn('tmp_uuid');
        });

        /*
        ===============================
        STEP 5 — Update child tables
        ===============================
        */

        foreach ([
            'purchase_invoice_lifecycle',
            'purchase_invoice_items'
        ] as $tbl) {

            Schema::table($tbl, function (Blueprint $table) {
                if (Schema::hasColumn($table->getTable(), 'purchase_invoice_id')) {
                    $table->dropColumn('purchase_invoice_id');
                }
            });

            Schema::table($tbl, function (Blueprint $table) {
                $table->char('purchase_invoice_id', 36)->nullable();
            });

            DB::statement("UPDATE {$tbl} SET purchase_invoice_id = tmp_uuid");

            Schema::table($tbl, function (Blueprint $table) {
                $table->dropColumn('tmp_uuid');
            });
        }

        /*
        ===============================
        STEP 6 — Recreate FK
        ===============================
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

