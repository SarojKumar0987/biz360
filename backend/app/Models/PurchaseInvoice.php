<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class PurchaseInvoice extends Model
{
    protected $table = 'purchase_invoices';
    protected $primaryKey = 'purchase_invoice_id';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $fillable = [
        'easebuzz_purchaseinvoices_id',
        'purchase_invoice_number',
        'buyer_business_id',
        'seller_customer_id',
        'linked_sales_invoice_id',
        'source_platform',
        'invoice_date',
        'due_date',
        'credit_period_days',
        'seller_info',
        'buyer_info',
        'subtotal',
        'tax_amount',
        'total_amount',
        'paid_amount',
        'payment_status',
        'current_status',
        'received_at',
        'rejection_reason',
        'internal_note',
        'inventory_posted'
    ];

    protected $casts = [
        'seller_info' => 'array',
        'buyer_info'  => 'array',
    ];

    public function items()
    {
        return $this->hasMany(PurchaseInvoiceItem::class, 'purchase_invoice_id', 'purchase_invoice_id');
    }
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->purchase_invoice_id) {
                $model->purchase_invoice_id = (string) Str::uuid();
            }
        });
    }
}
