<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class Program extends Model
{
    use HasFactory;
    protected $table = 'programs';
    protected $primaryKey = 'program_id';
    public $incrementing = false;
    protected $keyType = 'string';

    /**
     * Mass assignable fields
     */
    protected $fillable = [
        'program_id',
        'program_code',
        'program_name',
        'program_type',
        'custom_program_type',
        'is_default_marketplace',
        'visibility',
        'program_description',
        'program_logo',
        'program_status',
        'start_date',
        'end_date',

        // NEW FIELDS
        'anchor_type',
        'anchor_id',

        'is_financing_enabled',
        'is_promotion_enabled',
        'is_incentive_enabled',

        'current_member_count',
        'show_leaderboard',
        'is_exclusive_program',

        'program_config',
        'created_by_type',

        'max_members',
        'program_highlights',
        'terms_conditions',
        'lenders',
        'supports_invoice_financing',
        'auto_finance_on_invoice',
        'admin_id'
    ];

    /**
     * Attribute casting
     */
    protected $casts = [
        'program_id'                 => 'string',
        'is_default_marketplace'     => 'boolean',
        'is_financing_enabled'       => 'boolean',
        'is_promotion_enabled'       => 'boolean',
        'is_incentive_enabled'       => 'boolean',
        'is_exclusive_program'       => 'boolean',
        'show_leaderboard'           => 'boolean',
        'supports_invoice_financing' => 'boolean',
        'auto_finance_on_invoice'    => 'boolean',
        'start_date'                 => 'date',
        'end_date'                   => 'date',
        'program_highlights'         => 'array',
        'lenders'                    => 'array',
        'program_config'             => 'array',
    ];


    public function schemes()
    {
        return $this->hasMany(ProgramScheme::class, 'program_id', 'program_id');
    }


    public function campaigns()
    {
        return $this->hasMany(ProgramCampaign::class, 'program_id', 'program_id');
    }

    public function memberships()
    {
        // Links programs.program_id to program_memberships.program_id
        return $this->hasMany(ProgramMemberships::class, 'program_id', 'program_id');
    }
    public function program()
    {
        return $this->belongsTo(Program::class, 'program_id', 'program_id');
    }
    /**
     * Auto-generate UUID on create
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->program_id)) {
                $model->program_id = (string) Str::uuid();
            }
        });
    }
}
