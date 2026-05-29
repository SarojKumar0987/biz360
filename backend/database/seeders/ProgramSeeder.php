<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use App\Models\AdminUser;
use Illuminate\Support\Facades\DB;

class ProgramSeeder extends Seeder
{
    public function run(): void
    {
        // Fetch Super Admin
        $admin = AdminUser::where('email', 'admin@gmail.com')->first();

        if (!$admin) {
            $this->command->warn('Admin user not found. Please run AdminUserSeeder first.');
            return;
        }

        // Prevent duplicate seed
        $exists = DB::table('programs')
            ->where('program_code', 'MARKETPLACE_001')
            ->exists();

        if ($exists) {
            $this->command->info('Marketplace program already exists.');
            return;
        }

        DB::table('programs')->insert([
            'program_id' => Str::uuid(),
            'admin_id'   => $admin->admin_id,
            'program_code' => 'MARKETPLACE_001',
            'program_name' => 'MARKETPLACE',
            'program_type'        => 'MARKETPLACE',
            'custom_program_type' => null,
            'is_default_marketplace' => true,
            'visibility'              => 'PUBLIC',
            'program_description' =>
            'Default marketplace program for all onboarded businesses.',
            'program_logo' => null,
            'program_status' => 'ACTIVE',
            'start_date' => now()->toDateString(),
            'end_date'   => null,
           // 'anchor_assignment' => null,
            'max_members'       => null,
            'program_highlights' => json_encode([
                'Digital onboarding',
                'Invoice financing',
                'Multiple lender support',
                'Fast approvals'
            ]),
            'terms_conditions' =>
            'Standard marketplace terms and conditions apply.',
            'lenders' => json_encode([]),
            'supports_invoice_financing' => true,
            'auto_finance_on_invoice'     => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
