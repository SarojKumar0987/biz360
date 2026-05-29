<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class BusinessPageDetail extends Model
{
    use HasFactory;

    protected $table = 'business_page_details';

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
        'slug',
        'tagline',
        'cover_image',
        'about_us',
        'year_established',
        'team_size',
        'website_url',
        'social_links',
        'industries_served',
        'services_offered',
        'business_highlights',
        'certifications',
        'key_clients',
        'gallery_images',
        'response_time',
        'payment_terms',
        'credit_support',
        'gst_verified',
        'bank_verified',
        'location_summary',
        'enable_enquiry',
        'enable_whatsapp',
        'whatsapp_number',
        'show_catalog',
        'featured_products_limit',
        'theme_color',
        'status',
    ];

    protected $casts = [
        'social_links' => 'array',
        'industries_served' => 'array',
        'services_offered' => 'array',
        'business_highlights' => 'array',
        'certifications' => 'array',
        'key_clients' => 'array',
        'gallery_images' => 'array',

        'credit_support' => 'boolean',
        'gst_verified' => 'boolean',
        'bank_verified' => 'boolean',
        'enable_enquiry' => 'boolean',
        'enable_whatsapp' => 'boolean',
        'show_catalog' => 'boolean',
    ];

    

    public function business()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id');
    }
}