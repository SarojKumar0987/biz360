<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Support\Facades\Hash;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Builder;

class AdminUser extends Authenticatable
{
    use HasApiTokens, HasFactory, HasUuids, Notifiable;

    protected $table = 'admin_users';
    protected $primaryKey = 'admin_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'name',
        'email',
        'phone',
        'password',
        'is_enabled_2fa',
        'pin_hash',
        'designation',
        'user_role',
        'department',
        'status',
        'email_verified_at',
    ];

    protected $hidden = [
        'password',
        'pin_hash',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'admin_id' => 'string',
        'is_enabled_2fa' => 'integer',
    ];

    protected $attributes = [
        'status' => 'pending',
        'is_enabled_2fa' => 0,
    ];

    /* ================= 2FA CONSTANTS ================= */

    const TWO_FA_NULL     = 0;
    const TWO_FA_ENABLED  = 1;
    const TWO_FA_DISABLED = 2;

    /* ================= MUTATORS ================= */

    public function setPinHashAttribute($value): void
    {
        if ($value) {
            $this->attributes['pin_hash'] = Hash::make($value);
        }
    }

    /* ================= HELPERS ================= */

    public function verifyPin(string $pin): bool
    {
        return $this->pin_hash && Hash::check($pin, $this->pin_hash);
    }

    public function isEmailVerified(): bool
    {
        return !is_null($this->email_verified_at);
    }

    public function isTwoFactorEnabled(): bool
    {
        return $this->is_enabled_2fa === self::TWO_FA_ENABLED;
    }

    public function isTwoFactorDisabled(): bool
    {
        return $this->is_enabled_2fa === self::TWO_FA_DISABLED;
    }

    public function setTwoFactorStatus(int $status): void
    {
        if (in_array($status, [
            self::TWO_FA_NULL,
            self::TWO_FA_ENABLED,
            self::TWO_FA_DISABLED
        ])) {
            $this->is_enabled_2fa = $status;
        }
    }

    /* ================= SCOPES ================= */

    public function scopeActive(Builder $query)
    {
        return $query->where('status', 'active');
    }

    public function scopePending(Builder $query)
    {
        return $query->where('status', 'pending');
    }
}
