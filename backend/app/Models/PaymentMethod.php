<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class PaymentMethod extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'payment_method';

    protected $primaryKey = 'payment_method_id';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'payment_method_id',
        'method_name',
        'gateway_method',
        'charge_percentage',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'charge_percentage' => 'decimal:2',
    ];
}
