<?php

namespace App\Services;

use App\Models\Program;
use App\Models\program_memberships;
use App\Models\ProgramScheme;
use App\Models\BusinessProfile;
use App\Models\ProgramInvite;
use App\Models\ProductsCatalog;
use App\Models\BusinessPageDetail;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Helpers\Validation\ProductValidator;
use Illuminate\Support\Facades\Http;

class ProductService
{
    public static function CreateProduct(Request $request)
    {
        // echo "<pre>";print_r($request->all());exit;
        $validation = ProductValidator::productsCatalogValidator($request);
        if ($validation !== true) {
            return HttpStatus::badRequest($validation);
        }
        // echo "<pre>";
        // print_r($request->all());
        // exit;
        $data = $request->only([

            'business_id',

            // Basic Info
            'name',
            'description',
            'item_type',
            'category',
            'subcategory',

            // Category Relations
            'industry_id',
            'category_id',
            'subcategory_id',

            // Product Identification
            'sku',
            'barcode',
            'slug',

            // Unit Details
            'unit',
            'unit_value',
            'allow_decimal_qty',

            // Pricing
            'min_price',
            'max_price',
            'price_type',
            'display_price',
            'default_discount_percentage',

            // GST & Tax
            'gst_percentage',
            'tax_type',
            'is_taxable',
            'hsn_code',
            'sac_code',
            'cess_percentage',
            'price_includes_tax',
            'currency',

            // Inventory
            'stock_quantity',
            'moq',
            'max_order_qty',

            // Business Rules
            'is_negotiable',
            'is_active',

            // Extra Data
            'attributes',
            'tags',
            'search_tags',
            'search_keywords',
            'search_synonyms',
            'sort_order',

            // Status
            'status',
            'approval_status',
        ]);
        $data['search_tags'] = json_encode($request->search_tags);
        $data['search_keywords'] = json_encode($request->search_keywords);
        $data['search_synonyms'] = json_encode($request->search_synonyms);
        $data['attributes'] = json_encode($data['attributes']);
        if ($request->hasFile('primary_image')) {

            $file = $request->file('primary_image');

            $path = $file->store('product', 'public');

            $data['primary_image'] = $path;
        }

        if ($request->hasFile('secondary_media')) {
            $secondaryMedia = [];

            foreach ($request->file('secondary_media') as $file) {
                $path = $file->store('product', 'public'); // auto unique name
                $secondaryMedia[] = $path;
            }
            $data['secondary_media'] = json_encode($secondaryMedia);
        }
        $product = ProductsCatalog::updateOrCreate(['id' => $request->product_id], $data);

        return HttpStatus::success('Product Create successfully.', $product->toArray());
    }
    public static function CreateProfile(Request $request)
    {
        // echo "<pre>";print_r($request->all());exit;
        $validation = ProductValidator::profileValidator($request);
        if ($validation !== true) {
            return HttpStatus::badRequest($validation);
        }
        $data = $request->only([

            'business_id',

            'slug',
            'tagline',


            'about_us',
            'year_established',
            'team_size',

            'website_url',

            // Arrays / JSON Fields
            'social_links',
            'industries_served',
            'services_offered',
            'business_highlights',
            'certifications',
            'key_clients',
            'gallery_images',

            // Business Info
            'response_time',
            'payment_terms',
            'credit_support',

            // Verification
            'gst_verified',
            'bank_verified',

            // Location
            'location_summary',

            // Features
            'enable_enquiry',
            'enable_whatsapp',
            'whatsapp_number',

            'show_catalog',
            'featured_products_limit',

            // UI
            'theme_color',

            // Status
            'status',
        ]);
        if ($request->hasFile('cover_image')) {
            $data['cover_image'] = $request->file('cover_image')
                ->store("profile_img", 'public');
        }
        if ($request->hasFile('gallery_images')) {
            $gallery_images = [];

            foreach ($request->file('gallery_images') as $file) {
                $path = $file->store('product', 'public'); // auto unique name
                $gallery_images[] = $path;
            }
            $data['gallery_images'] = json_encode($gallery_images);
        }
        // echo "<pre>";
        // print_r($data);
        // exit;
        $product = BusinessPageDetail::updateOrCreate(['id' => $request->business_page_id], $data);

        return HttpStatus::success('Business Page  Create successfully.', $product->toArray());
    }


    public static function commonProductListing($request, $business_id)
    {
        $business = BusinessProfile::where('business_id', $business_id)->exists();
        if (!$business) {
            return HttpStatus::notFound('Business not found.');
        }
        $product = BusinessProfile::select('business_name', 'trade_name', 'business_id', 'business_logo')->with('products')->where('business_id', $business_id)->get();

        return HttpStatus::success('Product Catalog List Fetch successfully.', $product->toArray());
    }
    public static function productListingPublic($request)
    {
        $query = ProductsCatalog::where('status', 'active');

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        // 🏷 Category filter
        if ($request->category) {
            $query->where('category', $request->category);
        }


        if ($request->subcategory) {
            $query->where('subcategory', $request->subcategory);
        }


        if ($request->min_price) {
            $query->where('min_price', '>=', $request->min_price);
        }

        if ($request->max_price) {
            $query->where('max_price', '<=', $request->max_price);
        }


        if ($request->in_stock) {
            $query->where('stock_quantity', '>', 0);
        }


        switch ($request->sort_by) {
            case 'price_low_high':
                $query->orderBy('min_price', 'asc');
                break;

            case 'price_high_low':
                $query->orderBy('min_price', 'desc');
                break;

            case 'latest':
                $query->orderBy('created_at', 'desc');
                break;

            default:
                $query->orderBy('sort_order', 'asc');
                break;
        }


        $perPage = $request->get('per_page', 10);
        $products = $query->paginate($perPage);

        return HttpStatus::success(
            'Product Catalog List Fetch successfully.',
            $products->toArray()
        );
    }

    public static function profileDetailsCommon($request, $business_id)
    {
        $business = BusinessProfile::where('business_id', $business_id)->exists();
        if (!$business) {
            return HttpStatus::notFound('Business not found.');
        }
        $product = BusinessProfile::with('businesspage')->with('products')->with('programjoin.program')->where('business_id', $business_id)->first();
        $product->programs = $product->programjoin->pluck('program');

        // Remove extra relation data
        unset($product->programjoin);
        return HttpStatus::success('Business Profile Details Fetch successfully.', $product->toArray());
    }

    public static function profiledetailsonlycommom($request, $business_id)
    {
        $business = BusinessProfile::where('business_id', $business_id)->exists();
        if (!$business) {
            return HttpStatus::notFound('Business not found.');
        }
        $businesspage = BusinessPageDetail::where('business_id', $business_id)->exists();
        if (!$businesspage) {
            return HttpStatus::notFound('Business Profile not created!.');
        }
        $product = BusinessPageDetail::firstWhere('business_id', $business_id);
        return HttpStatus::success('Business Profile Details Fetch successfully.', $product->toArray());
    }
    public static function ProductDetailscommom($request, $Product_id)
    {
        $product = ProductsCatalog::where('id', $Product_id)->get();
        return HttpStatus::success('Business Profile Details Fetch successfully.', $product->toArray());
    }
}
