<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class PurchaseInvoiceItem extends Model
{
    use HasFactory;

    protected $table = 'purchase_invoice_items';

    protected $primaryKey = 'purchase_invoice_item_id';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;
    protected $fillable = [
        'purchase_invoice_id',
        'inventory_id',
        'item_name',
        'hsn_code',
        'quantity',
        'unit_price',
        'discount_type',
        'discount_amount',
        'tax_type',
        'igst_amount',
        'cgst_amount',
        'sgst_amount',
        'total_amount',
        'created_at',
    ];

    protected $casts = [
        'quantity'        => 'decimal:2',
        'unit_price'      => 'decimal:2',
        'discount_value'  => 'decimal:2',
        'igst_amount'     => 'decimal:2',
        'cgst_amount'     => 'decimal:2',
        'sgst_amount'     => 'decimal:2',
        'total_amount'    => 'decimal:2',
        'created_at'      => 'datetime',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    public function invoice()
    {
        return $this->belongsTo(PurchaseInvoice::class, 'purchase_invoice_id', 'purchase_invoice_id');
    }

    public function inventory()
    {
        return $this->belongsTo(Inventory::class, 'inventory_id', 'inventory_id');
    }


    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->purchase_invoice_item_id) {
                $model->purchase_invoice_item_id = (string) Str::uuid();
            }
        });
    }
}
