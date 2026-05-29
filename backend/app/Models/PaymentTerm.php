<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class PaymentTerm extends Model
{
    use HasFactory;

    protected $table = 'payment_terms';

    protected $primaryKey = 'payment_term_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'payment_term_id',
        'business_id',
        'reference_id',
        'reference_type',
        'payment_type',
        'payment_percentage',
        'payment_amount',
        'credit_days',
        'due_date',
        'term_sequence',
        'remarks',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'payment_percentage' => 'decimal:2',
        'payment_amount'     => 'decimal:2',
        'due_date'           => 'date',
        'credit_days'        => 'integer',
        'term_sequence'      => 'integer',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    public function business()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }

    // Polymorphic reference (Quotation / PO / Invoice)
    public function reference()
    {
        return $this->morphTo(__FUNCTION__, 'reference_type', 'reference_id');
    }
}
