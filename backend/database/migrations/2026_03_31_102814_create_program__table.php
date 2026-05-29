<?php 
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Step 1: Drop column separately (safe way)
        if (Schema::hasColumn('programs', 'anchor_assignment')) {
            Schema::table('programs', function (Blueprint $table) {
                $table->dropColumn('anchor_assignment');
            });
        }

        Schema::table('programs', function (Blueprint $table) {

            // ⚠ Requires doctrine/dbal
            $table->enum('program_type', [
                'MARKETPLACE','FINANCING','SUPPLY_CHAIN','PROMOTION','CUSTOM'
            ])->default('MARKETPLACE')->change();

            // Anchor fields
            $table->enum('anchor_type', ['BUSINESS','ADMIN'])->nullable();
            $table->char('anchor_id', 36)->nullable()->index();

            // Feature flags
            $table->boolean('is_financing_enabled')->default(0);
            $table->boolean('is_promotion_enabled')->default(0);
            $table->boolean('is_incentive_enabled')->default(0);

            // Extra fields
            $table->integer('current_member_count')->default(0);
            $table->boolean('show_leaderboard')->default(1);
            $table->boolean('is_exclusive_program')->default(0);

            // JSON config
            $table->json('program_config')->nullable();

            // ⚠ Requires doctrine/dbal
            $table->enum('program_status', [
                'DRAFT','ACTIVE','PAUSED','CLOSED'
            ])->default('DRAFT')->change();

            // Creator
            $table->enum('created_by_type', ['ADMIN','SYSTEM'])->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('programs', function (Blueprint $table) {

            // ⚠ Requires doctrine/dbal
            $table->enum('program_type', [
                'MARKETPLACE','FINANCE','SUPPLY','CUSTOM'
            ])->default('MARKETPLACE')->change();

            // Drop columns safely
            $table->dropColumn([
                'anchor_type',
                'anchor_id',
                'is_financing_enabled',
                'is_promotion_enabled',
                'is_incentive_enabled',
                'current_member_count',
                'show_leaderboard',
                'is_exclusive_program',
                'program_config',
                'created_by_type'
            ]);

            // Re-add old column
            $table->string('anchor_assignment', 150)->nullable();

            // ⚠ Requires doctrine/dbal
            $table->enum('program_status', [
                'ACTIVE','PAUSED','CLOSED'
            ])->default('ACTIVE')->change();
        });
    }
};