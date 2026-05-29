<?php

namespace App\Helpers\Validation;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ProductValidator
{
    public static function productsCatalogValidator(Request $request)
    {
        $rules = [

            'business_id' => 'required|uuid|exists:business_profiles,business_id',

            // Basic Information
            'name' => 'required|string|max:255',

            'description' => 'nullable|string',

            'item_type' => 'required|in:goods,service',

            'category' => 'required|string|max:100',

            'subcategory' => 'nullable|string|max:100',

            // Product Identification
            'sku' => 'nullable|string|max:100',

            'barcode' => 'nullable|string|max:100',

            // Unit Details
            'unit' => 'required|string|max:50',

            'unit_value' => 'required|numeric|min:0',

            'allow_decimal_qty' => 'nullable|boolean',

            // Pricing
            'min_price' => 'required|numeric|min:0',

            'max_price' => 'nullable|numeric|gte:min_price',

            'price_type' => 'required|in:fixed,starting_from,negotiable,rfq',

            'display_price' => 'nullable|boolean',

            'default_discount_percentage' => 'nullable|numeric|min:0|max:100',

            // GST & Tax
            'gst_percentage' => 'required|numeric|min:0|max:100',

            'tax_type' => 'required|in:taxable,exempt,nil_rated,zero_rated',

            'is_taxable' => 'nullable|boolean',

            'hsn_code' => 'nullable|string|max:50',

            'sac_code' => 'nullable|string|max:50',

            'cess_percentage' => 'nullable|numeric|min:0|max:100',

            'price_includes_tax' => 'nullable|boolean',

            'currency' => 'nullable|string|max:10',

            // Inventory
            'stock_quantity' => 'nullable|integer|min:0',

            'moq' => 'nullable|integer|min:1',

            'max_order_qty' => 'nullable|integer|gte:moq',

            // Business Rules
            'is_negotiable' => 'nullable|boolean',

            'is_active' => 'nullable|boolean',

            // Media
            'primary_image' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048',
            'secondary_media' => 'nullable|array',
            'secondary_media.*' => 'image|mimes:jpg,jpeg,png,webp|max:2048',

            'attributes' => 'nullable|array',

            'tags' => 'nullable|string|max:255',

            'sort_order' => 'nullable|integer|min:0',

            // Status
            'status' => 'nullable|in:active,inactive',

            'approval_status' => 'nullable|in:pending,approved,rejected',
        ];

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
    public static function profileValidator(Request $request)
    {
        $rules = [

            'business_id' => [
                'required',
                'uuid',
                'exists:business_profiles,business_id',
                Rule::unique('business_page_details', 'business_id')
                    ->ignore($request->business_page_id, 'id'),
            ],

            'slug' => [
                'required',
                'string',
                'max:255',
                Rule::unique('business_page_details', 'slug')
                    ->ignore($request->business_page_id, 'id'),
            ],

            'tagline' => 'nullable|string|max:255',
            'cover_image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',

            'about_us' => 'nullable|string',

            'year_established' => 'nullable|integer|min:1800|max:' . date('Y'),
            'team_size' => 'nullable|string|max:50',

            'website_url' => 'nullable|url',

            'social_links' => 'nullable|array',
            'social_links.*' => 'nullable|url',

            'industries_served' => 'nullable|array',
            'industries_served.*' => 'string|max:255',

            'services_offered' => 'nullable|array',
            'services_offered.*' => 'string|max:255',

            'business_highlights' => 'nullable|array',
            'business_highlights.*' => 'string|max:255',

            'certifications' => 'nullable|array',
            'certifications.*' => 'string|max:255',

            'key_clients' => 'nullable|array',
            'key_clients.*' => 'string|max:255',

            'gallery_images' => 'nullable|array',
            'gallery_images.*' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',

            'response_time' => 'nullable|string|max:100',
            'payment_terms' => 'nullable|string|max:255',

            'credit_support' => 'nullable|boolean',
            'gst_verified' => 'nullable|boolean',
            'bank_verified' => 'nullable|boolean',

            'location_summary' => 'nullable|string|max:255',

            'enable_enquiry' => 'nullable|boolean',
            'enable_whatsapp' => 'nullable|boolean',

            'whatsapp_number' => 'nullable|string|max:15|required_if:enable_whatsapp,1',

            'show_catalog' => 'nullable|boolean',
            'featured_products_limit' => 'nullable|integer|min:1|max:100',

            'theme_color' => 'nullable|string|max:20',

            'status' => 'nullable|in:active,inactive',
        ];

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}
