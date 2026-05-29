<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class InvoiceItem extends Model
{
    use HasFactory;

    protected $table = 'invoice_items';
    protected $primaryKey = 'invoice_item_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'invoice_item_id',
        'invoice_id',
        'inventory_id',
        'quantity',
        'unit_price',
        'igst_amount',
        'cgst_amount',
        'sgst_amount',
        'total_amount',
        'discount_type',
        'discount_amount',
        'tax_type',
    ];

    protected $casts = [
        'invoice_item_id' => 'string',
        'invoice_id'      => 'string',
        'inventory_id'    => 'string',
        'quantity'        => 'decimal:2',
        'unit_price'      => 'decimal:2',
        'igst_amount'     => 'decimal:2',
        'cgst_amount'     => 'decimal:2',
        'sgst_amount'     => 'decimal:2',
        'total_amount'    => 'decimal:2',
        'discount_amount' => 'decimal:2',
    ];

    /**
     * Auto-generate UUID for invoice_item_id
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->invoice_item_id)) {
                $model->invoice_item_id = (string) Str::uuid();
            }
        });
    }

    /**
     * Relationships
     */

    // Invoice
    public function invoice()
    {
        return $this->belongsTo(SalesInvoice::class, 'invoice_id', 'invoice_id');
    }

    // Inventory item
    public function inventory()
    {
        return $this->belongsTo(Inventory::class, 'inventory_id', 'inventory_id');
    }
}
