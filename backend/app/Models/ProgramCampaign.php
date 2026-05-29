<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ProgramCampaign extends Model
{
    protected $table = 'program_campaigns';

    protected $primaryKey = 'campaign_id';

    public $incrementing = false; // UUID
    protected $keyType = 'string';

    protected $fillable = [
        'campaign_id',
        'program_id',
        'campaign_name',
        'campaign_type',
        'target_audience',
        'start_date',
        'end_date',
        'discount_percentage',
        'max_discount',
        'min_invoice_value',
        'min_volume',
        'reward_value',
        'total_budget',
        'utilized_budget',
        'eligibility',
        'rules_json',
        'media',
        'status',
    ];

    protected $casts = [
        'start_date'          => 'date',
        'end_date'            => 'date',
        
        'discount_percentage' => 'decimal:2',
        'max_discount'        => 'decimal:2',
        'min_invoice_value'   => 'decimal:2',
        'min_volume'          => 'decimal:2',
        'reward_value'        => 'decimal:2',
        'total_budget'        => 'decimal:2',
        'utilized_budget'     => 'decimal:2',

        'eligibility'         => 'array',
        'rules_json'          => 'array',
        'media'               => 'array',

        'created_at'          => 'datetime',
        'updated_at'          => 'datetime',
    ];

    public function program()
    {
        return $this->belongsTo(Program::class, 'program_id', 'program_id');
    }
   
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->campaign_id) {
                $model->campaign_id = (string) Str::uuid();
            }
        });
    }
}