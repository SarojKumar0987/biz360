<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BusinessDetailsBharatConnect extends Model
{
    protected $table = 'business_details_bharat_connect';

    protected $primaryKey = 'id';

    protected $fillable = [
        // References
        'business_id',
        'event',
        'easebuzz_user_id',

        // Bharat Connect Details
        'b2b_id',
        'sub_business_b2b_id_description',
        'sub_business_privacy_type',
        'sub_business_unit_type',
        'bharat_connect_status',
        'transaction_id',
        'result',
        'error_code',
        'error_detail',
        'error_field',

        // Parent Details
        'master_parent_id',
        'master_parent_b2b_id',
        'immediate_parent_id',
        'immediate_parent_b2b_id',

        // KYC Core
        'kyc_token',
        'kyc_status',
        'verification_level',
        'verification_level_kyc_status',
        'entity_type',

        // Corporate Identifiers
        'mcc_code',
        'cin',
        'din',

        // Consent
        'consent_event_description',
        'consent_url',
        'consent_parameter',
        'consent_status',
        'consent_timestamp',

        // JSON Columns
        'kyc_basic_details',
        'kyc_bank_details',
        'primary_business_identifier',
        'other_business_identifiers',
    ];

    protected $casts = [
        'kyc_basic_details' => 'array',
        'kyc_bank_details' => 'array',
        'primary_business_identifier' => 'array',
        'other_business_identifiers' => 'array',
        'consent_timestamp' => 'datetime',
    ];

    public function business()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }

    public function scopeByB2bId($query, $b2bId)
    {
        return $query->where('b2b_id', $b2bId);
    }

    public function scopeByGstin($query, $gstin)
    {
        return $query->where('kyc_basic_details->gstin', $gstin);
    }
}
