<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class OtpVerification extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'otp_verifications';
    protected $primaryKey = 'otp_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'otp_id',
        'contact_type',
        'contact_value',
        'otp_code',
        'expiry_time',
        'is_verified',
        'verified_at',
        'retry_count',
        'source'
    ];

    protected $casts = [
        'is_verified' => 'boolean',
        'expiry_time' => 'datetime',
        'verified_at' => 'datetime'
    ];

    public function isExpired(): bool
    {
        return now()->gt($this->expiry_time);
    }
}
