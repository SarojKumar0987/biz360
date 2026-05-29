<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ExternalFinancedInvoice extends Model
{
    use HasFactory;

    protected $table = 'external_financed_invoices';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'invoice_id',
        'request_id',
        'lender_id',
        'financed_amount',
        'interest_rate',
        'tenure_days',
        'repayment_status',
        'disbursement_reference_no',
        'disbursed_at',
        'lender_bank_details',
    ];

    protected $casts = [
        'financed_amount'     => 'decimal:2',
        'interest_rate'       => 'decimal:2',
        'tenure_days'         => 'integer',
        'disbursed_at'        => 'datetime',
        'lender_bank_details' => 'array',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($model) {
            if (empty($model->{$model->getKeyName()})) {
                $model->{$model->getKeyName()} = (string) Str::uuid();
            }
        });
    }

    /**
     * Relationships
     */
    public function invoice()
    {
        return $this->belongsTo(SalesInvoice::class, 'invoice_id', 'invoice_id');
    }

    public function request()
    {
        return $this->belongsTo(FinancingRequest::class, 'request_id', 'request_id');
    }
}