<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MasterStateSeeder extends Seeder
{
    public function run(): void
    {
        $states = [
            ['AP', 'Andhra Pradesh', '37'],
            ['AR', 'Arunachal Pradesh', '12'],
            ['AS', 'Assam', '18'],
            ['BR', 'Bihar', '10'],
            ['CG', 'Chhattisgarh', '22'],
            ['CH', 'Chandigarh', '04'],
            ['DH', 'Dadra and Nagar Haveli and Daman and Diu', '26'],
            ['DL', 'Delhi', '07'],
            ['GA', 'Goa', '30'],
            ['GJ', 'Gujarat', '24'],
            ['HR', 'Haryana', '06'],
            ['HP', 'Himachal Pradesh', '02'],
            ['JK', 'Jammu and Kashmir', '01'],
            ['JH', 'Jharkhand', '20'],
            ['KA', 'Karnataka', '29'],
            ['KL', 'Kerala', '32'],
            ['LA', 'Ladakh', '38'],
            ['LD', 'Lakshadweep', '31'],
            ['MP', 'Madhya Pradesh', '23'],
            ['MH', 'Maharashtra', '27'],
            ['MN', 'Manipur', '14'],
            ['ML', 'Meghalaya', '17'],
            ['MZ', 'Mizoram', '15'],
            ['NL', 'Nagaland', '13'],
            ['OR', 'Odisha', '21'],
            ['PB', 'Punjab', '03'],
            ['PY', 'Puducherry', '34'],
            ['RJ', 'Rajasthan', '08'],
            ['SK', 'Sikkim', '11'],
            ['TN', 'Tamil Nadu', '33'],
            ['TS', 'Telangana', '36'],
            ['TR', 'Tripura', '16'],
            ['UK', 'Uttarakhand', '05'],
            ['UP', 'Uttar Pradesh', '09'],
            ['WB', 'West Bengal', '19'],
            ['AN', 'Andaman and Nicobar Islands', '35'],
        ];

        foreach ($states as $state) {
            DB::table('master_state')->updateOrInsert(
                ['state_code' => $state[0]],
                [
                    'state_name' => $state[1],
                    'gst_code'   => $state[2],
                    'is_active'  => true,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }
    }
}
