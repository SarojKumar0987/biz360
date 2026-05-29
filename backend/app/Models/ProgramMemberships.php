<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class ProgramMemberships extends Model
{
    use HasFactory;

    protected $table = 'program_memberships';
    protected $primaryKey = 'membership_id';

    public $incrementing = false; // Using UUIDs
    public $timestamps = false;    // Manually handling created_at
    protected $keyType = 'string';

    protected $fillable = [
        'membership_id',
        'program_id',
        'business_id',
        'status',
        'role',
        'joined_via',
        'joined_at',
        'approved_by',
        'approved_at',
        'rejection_reason',
        'created_at',
    ];

    protected $casts = [
        'joined_at'   => 'datetime',
        'approved_at' => 'datetime',
        'created_at'  => 'datetime',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->membership_id) {
                $model->membership_id = (string) Str::uuid();
            }
            // Since public $timestamps = false, we set created_at manually
            if (!$model->created_at) {
                $model->created_at = now();
            }
        });
    }

    public function program()
    {
        return $this->belongsTo(Program::class, 'program_id', 'program_id');
    }

    public function business()
    {
        // Assuming your Business model uses business_id as primary key
        return $this->hasMany(BusinessProfile::class, 'business_id', 'business_id');
    }
}
