<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class QuotationNegotiation extends Model
{
    use HasFactory;

    protected $table = 'quotation_negotiations';

    protected $primaryKey = 'negotiation_id';
    public $incrementing = false;
    protected $keyType = 'string';

    public $timestamps = false; // only created_at exists

    protected $fillable = [
        'negotiation_id',
        'quotation_id',
        'negotiation_round',
        'proposed_by',
        'proposed_total_amount',
        'remarks',
        'negotiation_status',
        'created_by_user_id',
        'created_at',
    ];

    protected $casts = [
        'proposed_total_amount' => 'decimal:2',
        'negotiation_round'     => 'integer',
        'created_at'            => 'datetime',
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
            if (!$model->negotiation_id) {
                $model->negotiation_id = (string) Str::uuid();
            }
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    public function quotation()
    {
        return $this->belongsTo(Quotation::class, 'quotation_id', 'quotation_id');
    }
}
