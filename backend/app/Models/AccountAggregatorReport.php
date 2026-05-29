<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use App\Models\Consent;

class AccountAggregatorReport extends Model
{
    use HasFactory;

    protected $table = 'account_aggregator_report';
    protected $primaryKey = 'report_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'business_id',
        'consent_id',
        'aa_vendor',
        'purpose',
        'fetch_status',
        'call_report_data',
        'report_data',
        'linked_accounts',
        'fetch_date',
        'consent_expiry',
    ];

    protected $casts = [
        'call_report_data' => 'array',
        'report_data' => 'array',
        'linked_accounts' => 'integer',
        'fetch_date' => 'datetime',
        'consent_expiry' => 'datetime',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->report_id) {
                $model->report_id = (string) Str::uuid();
            }
        });
    }

    /* ================= RELATIONSHIPS ================= */

    public function business()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }

    public function consent()
    {
        return $this->belongsTo(Consent::class, 'consent_id', 'consent_id');
    }
}
