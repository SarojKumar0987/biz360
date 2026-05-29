<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;


class PaymentMethodSeeder extends Seeder
{
    public function run()
    {
        DB::table('payment_method')->insert([
            [
                'payment_method_id' => Str::uuid(),
                'method_name' => 'UPI',
                'gateway_method' => 'upi',
                'charge_percentage' => 0,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'payment_method_id' => Str::uuid(),
                'method_name' => 'Debit Card',
                'gateway_method' => 'card',
                'charge_percentage' => 1.00,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'payment_method_id' => Str::uuid(),
                'method_name' => 'Credit Card',
                'gateway_method' => 'card',
                'charge_percentage' => 2.00,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'payment_method_id' => Str::uuid(),
                'method_name' => 'Net Banking',
                'gateway_method' => 'netbanking',
                'charge_percentage' => 1.50,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now()
            ]
        ]);
    }
}
