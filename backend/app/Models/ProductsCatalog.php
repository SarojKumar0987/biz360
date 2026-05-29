<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class ProductsCatalog extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'products_catalog';

    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->id)) {
                $model->id = (string) Str::uuid();
            }
        });
    }

    protected $fillable = [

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

        // Media
        'primary_image',
        'secondary_media',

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
    ];

    protected $casts = [

        // Arrays / JSON
        'secondary_media' => 'array',
        'attributes' => 'array',
        'search_tags' => 'array',
        'search_keywords' => 'array',
        'search_synonyms' => 'array',

        // Boolean
        'allow_decimal_qty' => 'boolean',
        'display_price' => 'boolean',
        'is_taxable' => 'boolean',
        'price_includes_tax' => 'boolean',
        'is_negotiable' => 'boolean',
        'is_active' => 'boolean',

        // Decimal
        'unit_value' => 'decimal:2',
        'min_price' => 'decimal:2',
        'max_price' => 'decimal:2',
        'default_discount_percentage' => 'decimal:2',
        'gst_percentage' => 'decimal:2',
        'cess_percentage' => 'decimal:2',
    ];



    public function business()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id');
    }

    public function industry()
    {
        return $this->belongsTo(Industry::class, 'industry_id');
    }

    public function category()
    {
        return $this->belongsTo(ProductCategory::class, 'category_id');
    }

    public function subcategory()
    {
        return $this->belongsTo(ProductSubcategory::class, 'subcategory_id');
    }
}
