<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class CustomerAddress extends Model
{
    use HasFactory;

    protected $table = 'customer_addresses';
    protected $primaryKey = 'address_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'address_id',
        'customer_id',
        'easebuzz_id',
        'address_line_1',
        'address_line_2',
        'address_line_3',
        'city',
        'state',
        'pincode',
        'country',
        'address_type',
    ];

    protected $casts = [
        'address_id'  => 'string',
        'customer_id' => 'string',
    ];

    /**
     * Auto-generate UUID for address_id
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->address_id)) {
                $model->address_id = (string) Str::uuid();
            }
        });
    }

    /**
     * Relationship to Customer
     */
    public function customer()
    {
        return $this->belongsTo(Customer::class, 'customer_id', 'customer_id');
    }
}
