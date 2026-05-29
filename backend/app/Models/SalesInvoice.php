<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class SalesInvoice extends Model
{
    use HasFactory;

    protected $table = 'sales_invoices';
    protected $primaryKey = 'invoice_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'invoice_id',
        'business_id',
        'customer_id',
        'program_id',
        'easebuzz_invoice_id',
        'easebuzz_synced_at',
        'invoice_number',
        'program_reference_no',
        'invoice_type',
        'invoice_date',
        'due_date',
        'place_of_supply',
        'credit_period_days',
        'seller_info',
        'buyer_info',
        'authorised_sign_details',
        'invoice_meta_data',
        'bank_details',
        'subtotal',
        'tax_amount',
        'total_amount',
        'allow_manual_payment',
        'allow_partial_payment',
        'current_status',
        'financing_lender_id',
        'financing_status',
        'last_action_at',
        'cancelled_at',
        'cancel_reason',
        'invoice_source',
        'invoice_locked',
        'payment_route',
        'internal_note',
        'paid_amount',
        'payment_status',
        'total_discount',
    ];

    protected $casts = [
        'invoice_id'               => 'string',
        'business_id'              => 'string',
        'customer_id'              => 'string',
        'program_id'               => 'string',
        'invoice_date'             => 'datetime',
        'due_date'                 => 'datetime',
        'seller_info'              => 'array',
        'buyer_info'               => 'array',
        'authorised_sign_details'  => 'array',
        'invoice_meta_data'        => 'array',
        'bank_details'             => 'array',
        'subtotal'                 => 'decimal:2',
        'tax_amount'               => 'decimal:2',
        'total_amount'             => 'decimal:2',
        'total_discount'           => 'decimal:2',
        'allow_manual_payment'     => 'boolean',
        'allow_partial_payment'    => 'boolean',
        'last_action_at'           => 'datetime',
        'cancelled_at'             => 'datetime',
        'invoice_locked'           => 'boolean',
        'paid_amount'              => 'decimal:2',
        'payment_status'           => 'string',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->invoice_id)) {
                $model->invoice_id = (string) Str::uuid();
            }
        });
    }

    // Relationships
    public function businessProfile()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class, 'customer_id', 'customer_id');
    }

    public function program()
    {
        return $this->belongsTo(Program::class, 'program_id', 'program_id');
    }

    public function items()
    {
        return $this->hasMany(InvoiceItem::class, 'invoice_id', 'invoice_id');
    }

    public function lifecycles()
    {
        return $this->hasMany(SalesInvoiceLifecycle::class, 'invoice_id', 'invoice_id');
    }
    public function logistics()
    {
        return $this->hasOne(InvoiceLogisticsDetail::class, 'invoice_id', 'invoice_id');
    }
}
