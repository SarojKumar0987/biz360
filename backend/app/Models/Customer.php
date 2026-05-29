<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class Customer extends Model
{
    use HasFactory;

    protected $table = 'customers';
    protected $primaryKey = 'customer_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'customer_id',
        'business_id',
        'bharat_connect_b2b_id',
        'customer_name',
        'gstin',
        'email',
        'phone',
        'counterparty_flag',
        'easebuuzz_id'
    ];

    protected $casts = [
        'customer_id' => 'string',
        'business_id' => 'string',
        'counterparty_flag' => 'boolean',
    ];

    /**
     * Auto-generate UUID for customer_id
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->customer_id)) {
                $model->customer_id = (string) Str::uuid();
            }
        });
    }

    /**
     * Relationship to BusinessProfile
     */
    public function businessProfile()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }

    public function addresses()
    {
        return $this->hasMany(CustomerAddress::class, 'customer_id', 'customer_id');
    }
}
