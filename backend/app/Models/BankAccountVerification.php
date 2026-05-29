<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class BankAccountVerification extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'bank_account_verification';
    protected $primaryKey = 'verification_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'business_id',
        'bank_name',
        'ifsc',
        'account_no_masked',
        'account_no_full',
        'verification_status',
        'verified_at',
        'remarks'
    ];

    protected $casts = [
        'verified_at' => 'datetime',
        'verification_id' => 'string',
        'business_id' => 'string',
    ];

    protected $hidden = [
        'account_no_full',
    ];

    protected $attributes = [
        'verification_status' => 'pending',
    ];

    /**
     * Relationship with BusinessProfile
     */
    public function businessProfile()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }
}
