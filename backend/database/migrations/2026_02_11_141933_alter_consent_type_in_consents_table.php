<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("
            ALTER TABLE consents
            MODIFY consent_type
            ENUM('onetime', 'periodic', 'both')
            NULL
            DEFAULT 'both'
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("
            ALTER TABLE consents
            MODIFY consent_type
            ENUM('onetime', 'periodic')
            NULL
            DEFAULT 'onetime'
        ");
    }
};
