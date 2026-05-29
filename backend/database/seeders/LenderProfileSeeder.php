<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LendersProfile;

class LenderProfileSeeder extends Seeder
{
    public function run(): void
    {
        // We use firstOrCreate so it doesn't create duplicates if you run it twice
        LendersProfile::firstOrCreate(
            ['lender_code' => 'LDR-DEFAULT-001'],
            [
                'lender_name'         => 'AntPay Capital Solutions',
                'lender_type'         => 'FINTECH',
                'contact_email'       => 'financing@antpay.in',
                'contact_phone'       => '1800-123-456',
                'bank_name'           => 'HDFC Bank',
                'account_number'      => '50200012345678',
                'ifsc_code'           => 'HDFC0001234',
                'account_holder_name' => 'AntPay FinTech Pvt Ltd',
                'account_type'        => 'SETTLEMENT',
                'is_active'           => 1
            ]
        );
    }
}