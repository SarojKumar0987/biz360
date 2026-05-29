<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MasterHsnSacSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $hsnData = [
            ['hsn_sac' => '401', 'sector' => 'FMCG & Food', 'category' => 'Dairy', 'detailed_description' => 'Milk and cream, fresh or chilled, whether or not packaged or branded', 'supported_gst_rates' => json_encode([0, 5])],
            ['hsn_sac' => '402', 'sector' => 'FMCG & Food', 'category' => 'Dairy', 'detailed_description' => 'Milk and cream, concentrated or containing added sugar (milk powder, condensed milk)', 'supported_gst_rates' => json_encode([5, 18])],
            ['hsn_sac' => '403', 'sector' => 'FMCG & Food', 'category' => 'Dairy', 'detailed_description' => 'Curd, yogurt, lassi, buttermilk and fermented milk products', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '901', 'sector' => 'FMCG & Food', 'category' => 'Beverages', 'detailed_description' => 'Coffee, whether raw, roasted or instant', 'supported_gst_rates' => json_encode([5, 18])],
            ['hsn_sac' => '902', 'sector' => 'FMCG & Food', 'category' => 'Beverages', 'detailed_description' => 'Tea, whether or not flavoured', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '904', 'sector' => 'FMCG & Food', 'category' => 'Spices', 'detailed_description' => 'Pepper, chillies, capsicum', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '906', 'sector' => 'FMCG & Food', 'category' => 'Spices', 'detailed_description' => 'Cinnamon', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '910', 'sector' => 'FMCG & Food', 'category' => 'Spices', 'detailed_description' => 'Ginger, turmeric, saffron', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '1006', 'sector' => 'FMCG & Food', 'category' => 'Cereals', 'detailed_description' => 'Rice, paddy, husked or milled', 'supported_gst_rates' => json_encode([0, 5])],
            ['hsn_sac' => '1101', 'sector' => 'FMCG & Food', 'category' => 'Flour', 'detailed_description' => 'Wheat or meslin flour, atta, maida, suji', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '1507', 'sector' => 'FMCG & Food', 'category' => 'Edible Oils', 'detailed_description' => 'Soya-bean oil', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '1511', 'sector' => 'FMCG & Food', 'category' => 'Edible Oils', 'detailed_description' => 'Palm oil and its fractions', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '1512', 'sector' => 'FMCG & Food', 'category' => 'Edible Oils', 'detailed_description' => 'Sunflower, safflower oil', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '1513', 'sector' => 'FMCG & Food', 'category' => 'Edible Oils', 'detailed_description' => 'Coconut oil', 'supported_gst_rates' => json_encode([5, 18])],
            ['hsn_sac' => '1701', 'sector' => 'FMCG & Food', 'category' => 'Sweeteners', 'detailed_description' => 'Cane or beet sugar', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '1702', 'sector' => 'FMCG & Food', 'category' => 'Sweeteners', 'detailed_description' => 'Jaggery, khandsari and other sugars', 'supported_gst_rates' => json_encode([0, 5])],
            ['hsn_sac' => '1806', 'sector' => 'FMCG & Food', 'category' => 'Confectionery', 'detailed_description' => 'Chocolate and cocoa products', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '1905', 'sector' => 'FMCG & Food', 'category' => 'Bakery', 'detailed_description' => 'Bread, cakes, biscuits and bakery products', 'supported_gst_rates' => json_encode([5, 18])],
            ['hsn_sac' => '2008', 'sector' => 'FMCG & Food', 'category' => 'Processed Food', 'detailed_description' => 'Preserved fruits, nuts and edible parts', 'supported_gst_rates' => json_encode([12, 18])],
            ['hsn_sac' => '2106', 'sector' => 'FMCG & Food', 'category' => 'Processed Food', 'detailed_description' => 'Food preparations not elsewhere specified', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '2202', 'sector' => 'FMCG & Food', 'category' => 'Beverages', 'detailed_description' => 'Aerated waters, soft drinks', 'supported_gst_rates' => json_encode([40])],
            ['hsn_sac' => '5201', 'sector' => 'Textiles', 'category' => 'Raw Material', 'detailed_description' => 'Raw cotton, whether or not ginned', 'supported_gst_rates' => json_encode([0])],
            ['hsn_sac' => '5205', 'sector' => 'Textiles', 'category' => 'Yarn', 'detailed_description' => 'Cotton yarn (other than sewing thread)', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '5402', 'sector' => 'Textiles', 'category' => 'Yarn', 'detailed_description' => 'Synthetic filament yarn', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '5208', 'sector' => 'Textiles', 'category' => 'Fabric', 'detailed_description' => 'Woven cotton fabrics', 'supported_gst_rates' => json_encode([5, 12])],
            ['hsn_sac' => '5407', 'sector' => 'Textiles', 'category' => 'Fabric', 'detailed_description' => 'Woven synthetic filament fabrics', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '5806', 'sector' => 'Textiles', 'category' => 'Accessories', 'detailed_description' => 'Narrow woven fabrics, elastic tapes', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '5807', 'sector' => 'Textiles', 'category' => 'Accessories', 'detailed_description' => 'Labels, badges and similar textile articles', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '6109', 'sector' => 'Apparels', 'category' => 'Garments', 'detailed_description' => 'T-shirts, singlets, vests (knitted or crocheted)', 'supported_gst_rates' => json_encode([5, 12])],
            ['hsn_sac' => '6217', 'sector' => 'Apparels', 'category' => 'Accessories', 'detailed_description' => 'Made-up clothing accessories', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '6403', 'sector' => 'Apparels', 'category' => 'Footwear', 'detailed_description' => 'Leather footwear', 'supported_gst_rates' => json_encode([5, 18])],
            ['hsn_sac' => '6404', 'sector' => 'Apparels', 'category' => 'Footwear', 'detailed_description' => 'Footwear with textile uppers', 'supported_gst_rates' => json_encode([5, 18])],
            ['hsn_sac' => '4202', 'sector' => 'Apparels', 'category' => 'Accessories', 'detailed_description' => 'Bags, handbags, backpacks', 'supported_gst_rates' => json_encode([12, 18])],
            ['hsn_sac' => '8471', 'sector' => 'Electronics', 'category' => 'IT Hardware', 'detailed_description' => 'Computers, laptops, data processing machines', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8517', 'sector' => 'Electronics', 'category' => 'Communication', 'detailed_description' => 'Mobile phones, telecom devices and parts', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8504', 'sector' => 'Electronics', 'category' => 'Power', 'detailed_description' => 'Transformers, chargers, adapters', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8507', 'sector' => 'Electronics', 'category' => 'Power', 'detailed_description' => 'Electric accumulators, batteries', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8536', 'sector' => 'Electronics', 'category' => 'Electrical', 'detailed_description' => 'Switches, sockets, relays, connectors', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8544', 'sector' => 'Electronics', 'category' => 'Electrical', 'detailed_description' => 'Insulated wires, cables and conductors', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8528', 'sector' => 'Electronics', 'category' => 'Consumer', 'detailed_description' => 'Televisions, monitors, projectors', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '9405', 'sector' => 'Electronics', 'category' => 'Lighting', 'detailed_description' => 'Lamps, LED lights, luminaires', 'supported_gst_rates' => json_encode([12, 18])],
            ['hsn_sac' => '8501', 'sector' => 'Electronics', 'category' => 'Motors', 'detailed_description' => 'Electric motors and generators', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8413', 'sector' => 'Electronics', 'category' => 'Pumps', 'detailed_description' => 'Water and liquid pumps', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8418', 'sector' => 'Appliances', 'category' => 'Refrigeration', 'detailed_description' => 'Refrigerators, freezers, cold storage equipment & parts', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8509', 'sector' => 'Appliances', 'category' => 'Kitchen', 'detailed_description' => 'Mixers, grinders, food processors', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8516', 'sector' => 'Appliances', 'category' => 'Heating', 'detailed_description' => 'Electric heaters, kettles, immersion rods', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8450', 'sector' => 'Appliances', 'category' => 'Laundry', 'detailed_description' => 'Washing machines', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8415', 'sector' => 'Appliances', 'category' => 'Cooling', 'detailed_description' => 'Air conditioners', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8421', 'sector' => 'Appliances', 'category' => 'Water', 'detailed_description' => 'Filters, purifiers, centrifuges', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '1001', 'sector' => 'Agriculture', 'category' => 'Crops', 'detailed_description' => 'Wheat and meslin', 'supported_gst_rates' => json_encode([0])],
            ['hsn_sac' => '1005', 'sector' => 'Agriculture', 'category' => 'Crops', 'detailed_description' => 'Maize (corn)', 'supported_gst_rates' => json_encode([0])],
            ['hsn_sac' => '1201', 'sector' => 'Agriculture', 'category' => 'Oilseeds', 'detailed_description' => 'Soyabeans', 'supported_gst_rates' => json_encode([0])],
            ['hsn_sac' => '3101', 'sector' => 'Agrotech', 'category' => 'Fertilizers', 'detailed_description' => 'Organic manure, animal or vegetable fertilizers', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '3102', 'sector' => 'Agrotech', 'category' => 'Fertilizers', 'detailed_description' => 'Chemical and nitrogenous fertilizers', 'supported_gst_rates' => json_encode([5])],
            ['hsn_sac' => '3808', 'sector' => 'Agrotech', 'category' => 'Chemicals', 'detailed_description' => 'Pesticides, insecticides, fungicides', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8433', 'sector' => 'Agrotech', 'category' => 'Machinery', 'detailed_description' => 'Harvesting and threshing machinery', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '8436', 'sector' => 'Agrotech', 'category' => 'Machinery', 'detailed_description' => 'Poultry, dairy and horticulture machinery', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '8419', 'sector' => 'Agrotech', 'category' => 'Processing', 'detailed_description' => 'Food and agricultural processing machinery', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8423', 'sector' => 'Agrotech', 'category' => 'Measurement', 'detailed_description' => 'Weighing machines and scales', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '8424', 'sector' => 'Agrotech', 'category' => 'Irrigation', 'detailed_description' => 'Sprayers, drip and irrigation equipment', 'supported_gst_rates' => json_encode([12, 18])],
            ['hsn_sac' => '3917', 'sector' => 'Agrotech', 'category' => 'Pipes', 'detailed_description' => 'Plastic pipes and fittings (irrigation)', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '7306', 'sector' => 'Agrotech', 'category' => 'Pipes', 'detailed_description' => 'Iron and steel pipes', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '4819', 'sector' => 'Packaging', 'category' => 'Paper', 'detailed_description' => 'Cartons, boxes and cases of paper or paperboard', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '4821', 'sector' => 'Packaging', 'category' => 'Paper', 'detailed_description' => 'Paper labels, stickers and tags', 'supported_gst_rates' => json_encode([12])],
            ['hsn_sac' => '3923', 'sector' => 'Packaging', 'category' => 'Plastic', 'detailed_description' => 'Plastic bottles, jars, pouches and packing articles', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '7607', 'sector' => 'Packaging', 'category' => 'Metal', 'detailed_description' => 'Aluminium foil', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '7310', 'sector' => 'Packaging', 'category' => 'Metal', 'detailed_description' => 'Drums, cans, barrels and containers', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '9988', 'sector' => 'Services', 'category' => 'Job Work', 'detailed_description' => 'Manufacturing or processing services on physical inputs', 'supported_gst_rates' => json_encode([5, 18])],
            ['hsn_sac' => '9985', 'sector' => 'Services', 'category' => 'Labour', 'detailed_description' => 'Packing, loading, unloading, manual labour services', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '9986', 'sector' => 'Services', 'category' => 'Agriculture', 'detailed_description' => 'Support services to agriculture, forestry and fishing', 'supported_gst_rates' => json_encode([0])],
            ['hsn_sac' => '9987', 'sector' => 'Services', 'category' => 'Maintenance', 'detailed_description' => 'Installation, repair and maintenance of machinery', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '9967', 'sector' => 'Services', 'category' => 'Transport', 'detailed_description' => 'Goods transport services', 'supported_gst_rates' => json_encode([5, 12, 18])],
            ['hsn_sac' => '9984', 'sector' => 'Services', 'category' => 'Warehousing', 'detailed_description' => 'Storage and warehousing services', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '9954', 'sector' => 'Services', 'category' => 'Construction', 'detailed_description' => 'Industrial and commercial construction services', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '9983', 'sector' => 'Services', 'category' => 'IT Services, Other', 'detailed_description' => 'Software development, IT consulting and support, Advertising, branding and marketing services', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '9989', 'sector' => 'Services', 'category' => 'Printing & QC', 'detailed_description' => 'Printing, inspection, testing, certification services', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '2710', 'sector' => 'Industrial', 'category' => 'Lubricants', 'detailed_description' => 'Lubricating oils and greases (GST-covered only)', 'supported_gst_rates' => json_encode([18])],
            ['hsn_sac' => '3403', 'sector' => 'Industrial', 'category' => 'Lubricants', 'detailed_description' => 'Industrial lubricants and preparations', 'supported_gst_rates' => json_encode([18])],
        ];

        foreach ($hsnData as $row) {
            DB::table('master_hsn_sac')->updateOrInsert(
                ['hsn_sac' => $row['hsn_sac']],
                [
                    'sector' => $row['sector'],
                    'category' => $row['category'],
                    'detailed_description' => $row['detailed_description'],
                    'supported_gst_rates' => json_encode($row['supported_gst_rates']),
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }
    }
}
