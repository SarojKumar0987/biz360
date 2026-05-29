<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class ProductCategory extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'product_categories';
    protected $keyType = 'string';
    public $incrementing = false;

    // Perfectly matches your DB schema now
    protected $fillable = [
        'industry_id',
        'category_name',
        'slug',
        'description',
        'icon_image',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active'  => 'boolean',
        'sort_order' => 'integer',
    ];

    public function industry()
    {
        return $this->belongsTo(Industry::class, 'industry_id');
    }

    public function subcategories()
    {
        return $this->hasMany(ProductSubcategory::class, 'category_id');
    }

    public function products()
    {
        return $this->hasMany(ProductsCatalog::class, 'category_id');
    }
}
