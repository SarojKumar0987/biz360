<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class ProductSubcategory extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'product_subcategories';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'category_id',
        'subcategory_name',
        'slug',
        'description',
        'icon_image',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    // 1. Appends the virtual attributes to the JSON response
    protected $appends = [
        'category_name', 
        'industry_id', 
        'industry_name'
    ];

    // 2. Hides the heavy nested relationship objects from the JSON response
    protected $hidden = [
        'category'
    ];

    /**
     * Relationships
     */
    public function category()
    {
        return $this->belongsTo(ProductCategory::class, 'category_id');
    }

    public function products()
    {
        return $this->hasMany(ProductsCatalog::class, 'subcategory_id');
    }

    /**
     * Accessors (Virtual Columns)
     */
    public function getCategoryNameAttribute()
    {
        return $this->category?->category_name;
    }

    public function getIndustryIdAttribute()
    {
        return $this->category?->industry_id;
    }

    public function getIndustryNameAttribute()
    {
        // Traverses Subcategory -> Category -> Industry safely
        return $this->category?->industry?->industry_name;
    }
}