<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Consent extends Model
{
    use HasFactory;

    protected $table = 'consents';
    protected $primaryKey = 'consent_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'business_id',
        'aa_vendor',
        'consent_type',
        'digitap_txn_id',
        'status',
        'valid_from',
        'valid_to',
    ];

    protected $casts = [
        'valid_from' => 'datetime',
        'valid_to'   => 'datetime',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->consent_id) {
                $model->consent_id = (string) Str::uuid();
            }
        });
    }

    /* ================= RELATIONSHIPS ================= */

    public function business()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }

    public function reports()
    {
        return $this->hasMany(AccountAggregatorReport::class, 'consent_id', 'consent_id');
    }
}
