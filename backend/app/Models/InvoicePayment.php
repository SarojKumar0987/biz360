<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class InvoicePayment extends Model
{
    use HasFactory;

    protected $table = 'invoice_payments';
    protected $primaryKey = 'payment_id';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $fillable = [
        'payment_id',
        'sales_invoice_id',
        'purchase_invoice_id',
        'amount',
        'payer_business_id',
        'payment_date',
        'payment_method',
        'payment_status',
        'transaction_id',
        'payment_gateway_response',
    ];
    protected $casts = [
        'payment_id' => 'string',
        'invoice_id' => 'string',
        'amount' => 'decimal:2',
        'payment_gateway_response' => 'array',
    ];

}
