<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
      // Remove old invalid string values
        DB::table('purchase_orders')
            ->update([
                'fulfillment_timeline' => null
            ]);

        Schema::table('purchase_orders', function (Blueprint $table) {
            $table->dateTime('fulfillment_timeline')
                ->nullable()
                ->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
       Schema::table('purchase_orders', function (Blueprint $table) {
            $table->string('fulfillment_timeline', 255)->nullable()->change();
        });
    }
};
