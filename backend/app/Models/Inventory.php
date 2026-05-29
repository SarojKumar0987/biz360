<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;

class Inventory extends Model
{
    use HasFactory;

    protected $table = 'inventories';
    protected $primaryKey = 'inventory_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'inventory_id',
        'business_id',
        'easebuzz_item_id',
        'sku_item',
        'item_name',
        'hsn_code',
        'unit_price',
        'igst_rate',
        'cgst_rate',
        'sgst_rate',
        'unit_of_measure',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'inventory_id' => 'string',
        'business_id'  => 'string',
        'unit_price'   => 'decimal:2',
        'igst_rate'    => 'decimal:2',
        'cgst_rate'    => 'decimal:2',
        'sgst_rate'    => 'decimal:2',
    ];

    /**
     * Auto-generate UUID for inventory_id
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->inventory_id)) {
                $model->inventory_id = (string) Str::uuid();
            }

            if (Auth::check()) {
                $model->created_by = Auth::id();
                $model->updated_by = Auth::id();
            }
        });

        static::updating(function ($model) {
            if (Auth::check()) {
                $model->updated_by = Auth::id();
            }
        });
    }

    /**
     * Relationship to BusinessProfile
     */
    public function businessProfile()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }
}
