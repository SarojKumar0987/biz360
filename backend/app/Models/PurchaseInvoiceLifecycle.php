<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class PurchaseInvoiceLifecycle extends Model
{
    use HasFactory;

    protected $table = 'purchase_invoice_lifecycle';
    protected $primaryKey = 'lifecycle_id';
    protected $keyType = 'string';
    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = [
        'purchase_invoice_id',
        'status_tag',
        'action_by',
        'remarks',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
        'created_at' => 'datetime',
    ];

    public function purchaseInvoice()
    {
        return $this->belongsTo(PurchaseInvoice::class, 'purchase_invoice_id', 'purchase_invoice_id');
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->lifecycle_id) {
                $model->lifecycle_id = (string) Str::uuid();
            }
        });
    }
}
