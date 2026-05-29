<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class PurchaseOrderLifecycle extends Model
{
    use HasFactory;

    protected $table = 'purchase_order_lifecycles';

    protected $primaryKey = 'lifecycle_id';
    public $incrementing = false;
    protected $keyType = 'string';

    public $timestamps = false; // only created_at exists

    protected $fillable = [
        'lifecycle_id',
        'purchase_order_id',
        'status_tag',
        'action_by',
        'action_by_id',
        'remarks',
        'metadata',
        'created_at',
    ];

    protected $casts = [
        'metadata'   => 'array',
        'created_at' => 'datetime',
    ];

    /*
    |--------------------------------------------------------------------------
    | Boot Method (Auto UUID)
    |--------------------------------------------------------------------------
    */

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (!$model->lifecycle_id) {
                $model->lifecycle_id = (string) Str::uuid();
            }
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    public function purchaseOrder()
    {
        return $this->belongsTo(PurchaseOrder::class, 'purchase_order_id', 'purchase_order_id');
    }
}
