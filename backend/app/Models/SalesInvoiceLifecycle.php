<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class SalesInvoiceLifecycle extends Model
{
    use HasFactory;

    protected $table = 'sales_invoice_lifecycles';
    protected $primaryKey = 'lifecycle_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'lifecycle_id',
        'invoice_id',
        'status_tag',
        'action_by',
        'action_by_id',
        'remarks',
        'metadata',
    ];

    protected $casts = [
        'lifecycle_id' => 'string',
        'invoice_id'   => 'string',
        'metadata'     => 'array',
    ];

    /**
     * Auto-generate UUID for lifecycle_id
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->lifecycle_id)) {
                $model->lifecycle_id = (string) Str::uuid();
            }
        });
    }

    /**
     * Relationships
     */

    // Belongs to SalesInvoice
    public function invoice()
    {
        return $this->belongsTo(SalesInvoice::class, 'invoice_id', 'invoice_id');
    }
}
