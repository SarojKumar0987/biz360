<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class InvoiceLogisticsDetail extends Model
{
    protected $table = 'invoice_logistics_details';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'invoice_id',
        'delivery_type',
        'transporter_name',
        'transporter_gstin',
        'vehicle_number',
        'lr_number',
        'tracking_number',
        'dispatch_date',
        'expected_delivery_date',
        'distance_km',
        'status',
        'delivery_notes',
    ];

    // Tell Laravel to automatically treat these as Carbon Date instances
    protected $casts = [
        'id'                     => 'string',
        'invoice_id'             => 'string',
        'dispatch_date'          => 'date',
        'expected_delivery_date' => 'date',
    ];

    /**
     * Auto-generate UUID for the primary key
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->id)) {
                $model->id = (string) Str::uuid();
            }
        });
    }

    /**
     * Relationship back to the main Sales Invoice
     */
    public function salesInvoice()
    {
        return $this->belongsTo(SalesInvoice::class, 'invoice_id', 'invoice_id');
    }
}