<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Support\Str;
class Receipt extends Model
{
    use HasUuids;

    protected $table = 'receipts';

    protected $primaryKey = 'receipt_id';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'receipt_id',
        'receipt_number',
        'sales_invoice_id',
        'buyer_business_id',
        'seller_business_id',
        'payment_id',
        'receipt_amount',
        'receipt_date',
        'remarks',
        'sent_to_buyer',
        'created_at'
    ];

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */
 protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->receipt_id) {
                $model->receipt_id = (string) Str::uuid();
            }
        });
    }
    public function salesInvoice()
    {
        return $this->belongsTo(SalesInvoice::class, 'sales_invoice_id', 'invoice_id');
    }

    public function payment()
    {
        return $this->belongsTo(InvoicePayment::class, 'payment_id', 'payment_id');
    }
}
