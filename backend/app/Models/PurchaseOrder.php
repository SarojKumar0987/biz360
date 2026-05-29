<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class PurchaseOrder extends Model
{
    use HasFactory;

    protected $table = 'purchase_orders';

    protected $primaryKey = 'purchase_order_id';
    public $incrementing = false;
    protected $keyType = 'string';

    public $timestamps = false; // manually handled in migration

    protected $fillable = [
        'purchase_order_id',
        'purchase_order_number',
        'quotation_id',
        'buyer_business_id',
        'seller_business_id',
        'order_date',
        'place_of_supply',
        'seller_info',
        'buyer_info',
        'payment_term_id',
        'subtotal',
        'tax_amount',
        'total_amount',
        'current_status',
        'po_locked',
        'fulfillment_timeline',
        'fulfillment_remark',
        'cancelled_at',
        'cancel_reason',
        'internal_note',
        'created_at',
        'updated_at',
    ];

    protected $casts = [
        'order_date'     => 'date',
        'seller_info'    => 'array',
        'buyer_info'     => 'array',
        'subtotal'       => 'decimal:2',
        'tax_amount'     => 'decimal:2',
        'total_amount'   => 'decimal:2',
        'po_locked'      => 'boolean',
        'fulfillment_timeline'  => 'datetime',
        'cancelled_at'   => 'datetime',
        'created_at'     => 'datetime',
        'updated_at'     => 'datetime',
    ];

    /*
    |--------------------------------------------------------------------------
    | Boot Method (Auto UUID)
    |--------------------------------------------------------------------------
    */

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->purchase_order_id) {
                $model->purchase_order_id = (string) Str::uuid();
            }
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    public function quotation()
    {
        return $this->belongsTo(Quotation::class, 'quotation_id', 'quotation_id');
    }

    public function paymentTerm()
    {
        return $this->belongsTo(PaymentTerm::class, 'payment_term_id', 'payment_term_id');
    }

    public function items()
    {
        return $this->hasMany(PurchaseOrderItem::class, 'purchase_order_id', 'purchase_order_id');
    }
}
