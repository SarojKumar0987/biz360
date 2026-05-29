<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class LendersProfile extends Model
{
    protected $table = 'lenders_profiles';
    protected $primaryKey = 'lender_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'lender_code',
        'lender_name',
        'lender_type',
        'contact_email',
        'contact_phone',
        'bank_name',
        'account_number',
        'ifsc_code',
        'account_holder_name',
        'account_type',
        'is_active',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (! $model->getKey()) {
                $model->{$model->getKeyName()} = (string) Str::uuid();
            }
        });
    }
}
