<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Industry extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'industries';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'industry_name',
        'slug',
        'description',
        'icon',
        'banner_image',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active'  => 'boolean',
        'sort_order' => 'integer',
    ];

    public function categories()
    {
        return $this->hasMany(ProductCategory::class, 'industry_id');
    }

    public function products()
    {
        return $this->hasMany(ProductsCatalog::class, 'industry_id');
    }
}