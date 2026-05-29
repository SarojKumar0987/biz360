<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class PaymentRequest extends Model
{
    use HasFactory;

    protected $table = 'payment_requests';
    protected $primaryKey = 'request_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'request_id',
        'invoice_id',
        'seller_business_id',
        'buyer_business_id',
        'request_type',
        'due_amount',
        'request_mode',
        'request_amount',
        'next_due_date',
        'bank_details',
        'request_status',
        'upi_id',
        'remarks',
        'payment_status',
        'request_status'
    ];

    protected $casts = [
        'bank_details' => 'array',
        'due_amount' => 'decimal:2',
        'request_amount' => 'decimal:2',
        'next_due_date' => 'date'
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->request_id) {
                $model->request_id = (string) Str::uuid();
            }
        });
    }
    public function salesInvoice()
{
    return $this->belongsTo(SalesInvoice::class, 'invoice_id', 'invoice_id');
}
public function purchaseInvoice()
{
    return $this->belongsTo(PurchaseInvoice::class, 'invoice_id', 'linked_sales_invoice_id');
}


}

