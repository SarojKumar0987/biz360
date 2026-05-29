<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Builder;

class BusinessUser extends Authenticatable
{
    use HasApiTokens, HasFactory, HasUuids, Notifiable;

    protected $table = 'business_user';
    protected $primaryKey = 'user_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'name',
        'user_name',
        'email',
        'mobile',
        'password',
        'status',
        'email_verified_at',
        'is_enabled_2fa',
        'pin_hash',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'pin_hash',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'user_id' => 'string',
        'is_enabled_2fa' => 'integer',
    ];

    protected $attributes = [
        'status' => 'pending',
        'is_enabled_2fa' => 0,
    ];

    const TWO_FA_NULL = 0;
    const TWO_FA_ENABLED = 1;
    const TWO_FA_DISABLED = 2;

    protected static function booted()
    {
        static::creating(function ($user) {
            if (!$user->status) {
                $user->status = 'pending';
            }
        });
    }

    // Automatically hash password
    public function setPasswordAttribute($value)
    {
        if ($value) {
            $this->attributes['password'] = Hash::make($value);
        }
    }

    public function setPinHashAttribute($value)
    {
        if ($value) {
            $this->attributes['pin_hash'] = Hash::make($value);
        }
    }

    public function verifyPin(string $pin)
    {
        return isset($this->pin_hash) && Hash::check($pin, $this->pin_hash);
    }

    // Scopes
    public function scopeActive(Builder $query)
    {
        return $query->where('status', 'active');
    }

    public function scopePending(Builder $query)
    {
        return $query->where('status', 'pending');
    }

    // Status/verification helpers
    public function isActive()
    {
        return $this->status === 'active';
    }

    public function isEmailVerified()
    {
        return !is_null($this->email_verified_at);
    }

    // 2FA helpers
    public function isTwoFactorEnabled()
    {
        return $this->is_enabled_2fa === self::TWO_FA_ENABLED;
    }

    public function isTwoFactorDisabled()
    {
        return $this->is_enabled_2fa === self::TWO_FA_DISABLED;
    }

    public function setTwoFactorStatus(int $status)
    {
        if (in_array($status, [self::TWO_FA_NULL, self::TWO_FA_ENABLED, self::TWO_FA_DISABLED])) {
            $this->is_enabled_2fa = $status;
        }
    }

    // Relationships
    public function gstDetails()
    {
        return $this->hasMany(GstDetails::class, 'user_id', 'user_id');
    }

    public function businessProfiles()
    {
        return $this->hasMany(BusinessProfile::class, 'user_id', 'user_id');
    }

    public function primaryBusinessProfile()
    {
        return $this->businessProfiles()->where('verified', true)->first();
    }

    public function hasVerifiedBusiness(): bool
    {
        return $this->businessProfiles()->where('verified', true)->exists();
    }

}
