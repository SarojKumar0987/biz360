<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;
class Quotation extends Model
{
    use HasFactory;

    protected $table = 'quotations';

    protected $primaryKey = 'quotation_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'quotation_id',
        'quotation_number',
        'business_id',
        'buyer_business_id',
        'customer_id',
        'quotation_date',
        'valid_until',
        'place_of_supply',
        'seller_info',
        'buyer_info',
        'authorised_sign_details',
        'quotation_meta_data',
        'bank_details',
        'payment_term_id',
        'subtotal',
        'tax_amount',
        'total_amount',
        'current_status',
        'quotation_locked',
        'converted_purchase_order_id',
        'last_action_at',
        'cancelled_at',
        'cancel_reason',
        'quotation_source',
        'internal_note'
    ];

    protected $casts = [
        'quotation_date'            => 'date',
        'valid_until'              => 'date',
        'last_action_at'           => 'datetime',
        'cancelled_at'             => 'datetime',

        'seller_info'              => 'array',
        'buyer_info'               => 'array',
        'authorised_sign_details'  => 'array',
        'quotation_meta_data'      => 'array',
        'bank_details'             => 'array',

        'quotation_locked'         => 'boolean',
    ];

   protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->quotation_id) {
                $model->quotation_id = (string) Str::uuid();
            }
        });
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class, 'customer_id', 'customer_id');
    }

    public function paymentTerm()
    {
        return $this->belongsTo(PaymentTerm::class, 'payment_term_id', 'payment_term_id');
    }
    public function items()
    {
        return $this->hasMany(QuotationItem::class, 'quotation_id', 'quotation_id');
    }
    public function lifecycle()
    {
        return $this->hasMany(QuotationLifecycle::class, 'quotation_id', 'quotation_id')->orderBy('created_at', 'asc');
    }
}
