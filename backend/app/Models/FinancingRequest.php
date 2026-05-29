<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class FinancingRequest extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'financing_requests';
    protected $primaryKey = 'request_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'request_id',
        'invoice_id',
        'business_id',
        'requested_amount',
        'request_status',
        'processed_by_id',
        'admin_remarks',
        'processed_at',
        'metadata',
    ];

    protected $casts = [
        'requested_amount' => 'decimal:2',
        'processed_at'     => 'datetime',
        'metadata'         => 'array',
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

    public function externalFinancing()
    {
        return $this->hasOne(ExternalFinancedInvoice::class, 'request_id', 'request_id');
    }
}