<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class BusinessReview extends Model
{
    use HasFactory;

    protected $table = 'business_reviews';

    protected $primaryKey = 'business_reviews_id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'buyer_business_id',
        'seller_business_id',
        'rating',
        'description',
        'verification_status',
    ];

    protected $casts = [
        'rating' => 'integer',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {

            if (empty($model->business_reviews_id)) {
                $model->business_reviews_id = (string) Str::uuid();
            }
        });
    }

    // Buyer Business
    public function buyerBusiness()
    {
        return $this->belongsTo(BusinessProfile::class, 'buyer_business_id', 'business_id');
    }

    // Seller Business
    public function sellerBusiness()
    {
        return $this->belongsTo(BusinessProfile::class, 'seller_business_id', 'business_id');
    }
}
