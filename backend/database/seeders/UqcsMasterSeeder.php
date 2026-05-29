<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UqcsMasterSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            ['uqc_code' => 'BAG', 'quantity_description' => 'BAGS'],
            ['uqc_code' => 'BAL', 'quantity_description' => 'BALE'],
            ['uqc_code' => 'BDL', 'quantity_description' => 'BUNDLES'],
            ['uqc_code' => 'BKL', 'quantity_description' => 'BUCKLES'],
            ['uqc_code' => 'BOU', 'quantity_description' => 'BILLIONS OF UNITS'],
            ['uqc_code' => 'BOX', 'quantity_description' => 'BOX'],
            ['uqc_code' => 'BTL', 'quantity_description' => 'BOTTLES'],
            ['uqc_code' => 'BUN', 'quantity_description' => 'BUNCHES'],
            ['uqc_code' => 'CAN', 'quantity_description' => 'CANS'],
            ['uqc_code' => 'CBM', 'quantity_description' => 'CUBIC METER'],
            ['uqc_code' => 'CCM', 'quantity_description' => 'CUBIC CENTIMETER'],
            ['uqc_code' => 'CMS', 'quantity_description' => 'CENTIMETER'],
            ['uqc_code' => 'CTN', 'quantity_description' => 'CARTONS'],
            ['uqc_code' => 'DOZ', 'quantity_description' => 'DOZEN'],
            ['uqc_code' => 'DRM', 'quantity_description' => 'DRUM'],
            ['uqc_code' => 'GGR', 'quantity_description' => 'GREAT GROSS'],
            ['uqc_code' => 'GMS', 'quantity_description' => 'GRAMS'],
            ['uqc_code' => 'GRS', 'quantity_description' => 'GROSS'],
            ['uqc_code' => 'GYD', 'quantity_description' => 'GROSS YARDS'],
            ['uqc_code' => 'KGS', 'quantity_description' => 'KILOGRAMS'],
            ['uqc_code' => 'KLR', 'quantity_description' => 'KILOLITRE'],
            ['uqc_code' => 'KME', 'quantity_description' => 'KILOMETRE'],
            ['uqc_code' => 'MLT', 'quantity_description' => 'MILLILITRE'],
            ['uqc_code' => 'MTR', 'quantity_description' => 'METERS'],
            ['uqc_code' => 'MTS', 'quantity_description' => 'METRIC TONS'],
            ['uqc_code' => 'NOS', 'quantity_description' => 'NUMBERS'],
            ['uqc_code' => 'PAC', 'quantity_description' => 'PACKS'],
            ['uqc_code' => 'PCS', 'quantity_description' => 'PIECES'],
            ['uqc_code' => 'PRS', 'quantity_description' => 'PAIRS'],
            ['uqc_code' => 'QTL', 'quantity_description' => 'QUINTAL'],
            ['uqc_code' => 'ROL', 'quantity_description' => 'ROLLS'],
            ['uqc_code' => 'SET', 'quantity_description' => 'SETS'],
            ['uqc_code' => 'SQF', 'quantity_description' => 'SQUARE FEET'],
            ['uqc_code' => 'SQM', 'quantity_description' => 'SQUARE METERS'],
            ['uqc_code' => 'SQY', 'quantity_description' => 'SQUARE YARDS'],
            ['uqc_code' => 'TBS', 'quantity_description' => 'TABLETS'],
            ['uqc_code' => 'TGM', 'quantity_description' => 'TEN GRAMS'],
            ['uqc_code' => 'THD', 'quantity_description' => 'THOUSANDS'],
            ['uqc_code' => 'TON', 'quantity_description' => 'TONNES'],
            ['uqc_code' => 'TUB', 'quantity_description' => 'TUBES'],
            ['uqc_code' => 'UGS', 'quantity_description' => 'US GALLONS'],
            ['uqc_code' => 'UNT', 'quantity_description' => 'UNITS'],
            ['uqc_code' => 'YDS', 'quantity_description' => 'YARDS'],
            ['uqc_code' => 'OTH', 'quantity_description' => 'OTHERS'],
        ];

        DB::table('uqcs_master')->insert($data);
    }
}
