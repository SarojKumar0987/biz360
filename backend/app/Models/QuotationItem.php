<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class QuotationItem extends Model
{
    use HasFactory;

    protected $table = 'quotation_items';

    protected $primaryKey = 'quotation_item_id';
    public $incrementing = false;
    protected $keyType = 'string';

    public $timestamps = false; // ❗ only created_at exists

    protected $fillable = [
        'quotation_item_id',
        'quotation_id',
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
        'created_at',
    ];

    protected $casts = [
        'quantity'        => 'decimal:2',
        'unit_price'      => 'decimal:2',
        'igst_amount'     => 'decimal:2',
        'cgst_amount'     => 'decimal:2',
        'sgst_amount'     => 'decimal:2',
        'total_amount'    => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'created_at'      => 'datetime',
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
        if (!$model->quotation_item_id) {
            $model->quotation_item_id = (string) Str::uuid();
        }
    });
}
    public function quotation()
    {
        return $this->belongsTo(Quotation::class, 'quotation_id', 'quotation_id');
    }

    public function inventory()
    {
        return $this->belongsTo(Inventory::class, 'inventory_id', 'inventory_id');
    }

}
