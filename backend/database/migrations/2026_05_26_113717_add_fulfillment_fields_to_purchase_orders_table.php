<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('purchase_orders', function (Blueprint $table) {
            $table->string('fulfillment_timeline', 255)->nullable()->after('po_locked');
            $table->text('fulfillment_remark')->nullable()->after('fulfillment_timeline');
        });
    }

    public function down(): void
    {
        Schema::table('purchase_orders', function (Blueprint $table) {
            $table->dropColumn([
                'fulfillment_timeline',
                'fulfillment_remark'
            ]);
        });
    }
};