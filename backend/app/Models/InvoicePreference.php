<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class InvoicePreference extends Model
{
    use HasFactory;

    protected $table = 'invoice_preferences';
    protected $primaryKey = 'invoice_preference_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'invoice_preference_id',
        'business_id',
        'business_name',
        'gstin',
        'place_of_supply',
        'business_contact',
        'business_email',
        'business_address',
        'business_logo',
        'invoice_prefix',
        'invoice_number',
        'increment_invoice',
        'credit_period',
        'calculate_due_date',
        'backdated_invoice',
        'invoice_template',
        'paper_size',
        'qr_code',
        'eway_bill',
        'e_invoice',
        'tally_sync_enabled',
        'hsn_sac',
        'bank_details',
        'show_bank_details',
        'payment_label',
        'terms_conditions',
        'invoice_notes',
        'signatory_name',
        'show_signatory_name',
        'show_signatory_sign',
        'signatory_sign',
    ];

    protected $casts = [
        'increment_invoice' => 'boolean',
        'calculate_due_date' => 'boolean',
        'backdated_invoice' => 'boolean',
        'qr_code' => 'boolean',
        'eway_bill' => 'boolean',
        'e_invoice' => 'boolean',
        'tally_sync_enabled' => 'boolean',
        'show_bank_details' => 'boolean',
        'show_signatory_name' => 'boolean',
        'show_signatory_sign' => 'boolean',
        'hsn_sac' => 'array',
        'bank_details' => 'array',
    ];

    /**
     * Auto-generate UUID
     */
    protected static function booted()
    {
        static::creating(function ($model) {
            if (!$model->invoice_preference_id) {
                $model->invoice_preference_id = (string) Str::uuid();
            }
        });
    }

    /**
     * Relationship with BusinessProfile
     */
    public function business()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }

    public function toFullArray()
    {
        $data = $this->toArray();

        $data['business_logo_url'] = !empty($this->business_logo)
            ? asset('storage/' . $this->business_logo)
            : null;

        $data['signatory_sign_url'] = !empty($this->signatory_sign)
            ? asset('storage/' . $this->signatory_sign)
            : null;

        return $data;
    }
}
