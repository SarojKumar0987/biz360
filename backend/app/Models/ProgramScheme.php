<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ProgramScheme extends Model
{
    protected $table = 'program_schemes';

    protected $primaryKey = 'scheme_id';

    public $incrementing = false; // UUID
    protected $keyType = 'string';

    protected $fillable = [
        'scheme_id',
        'program_id',
        'scheme_type',
        'scheme_name',
        'financing_type',
        'min_amount',
        'max_amount',
        'interest_rate_start',
        'processing_fee_start',
        'tenure_months',
        'lender_id',
        'lender_type',
        'risk_category',
        'eligibility',
        'rules_json',
        'media',
        'version',
        'status',
    ];

    protected $casts = [
        'min_amount' => 'decimal:2',
        'max_amount' => 'decimal:2',
        'interest_rate_start' => 'decimal:2',
        'processing_fee_start' => 'decimal:2',

        'tenure_months' => 'integer',
        'version' => 'integer',

        'eligibility' => 'array',
        'rules_json' => 'array',
        'media' => 'array',

        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function program()
    {
        return $this->belongsTo(Program::class, 'program_id', 'program_id');
    }
   
protected static function boot()
{
    parent::boot();

        static::creating(function ($model) {
            if (!$model->scheme_id) {
                $model->scheme_id = (string) Str::uuid();
            }
        });
    }

// public function lender()
// {
//     return $this->belongsTo(User::class, 'lender_id'); // change if lender model different
// }
}