<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Carbon\Carbon;

class GstDetails extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'gst_details';
    protected $primaryKey = 'gst_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'user_id',
        'http_response_code',
        'client_ref_num',
        'request_id',
        'result_code',
        'gstin',
        'pan_no',
        'legal_name',
        'trade_name',
        'registration_date',
        'gst_status',
        'taxpayer_type',
        'primary_business_place',
        'additional_business_places',
        'mandated_einvoice',
        'einvoice_enabled',
        'is_field_visit_done',
        'contacted_name',
        'contacted_mobile',
        'contacted_email',
        'aadhaar_verified',
        'ekyc_verified',
        'constitution_type',
        'jurisdiction_ctj',
        'jurisdiction_stj',
        'aggregate_turnover',
        'aggregate_turnover_fy',
        'percentage_tax_paid_cash',
        'einvoice_status',
        'activity_codes_json',
        'gstin_hsn_codes',
        'gstin_sac_code',
        'members_json',
        'filing_status_json',
        'filing_gaps_json',
        'goods_services_json',
        'total_months_available',
        'gstr1_filed_months',
        'gstr3b_filed_months',
        'delayed_filings',
        'bank_validation_status',
        'bank_count',
        'banks_json',
        'metadata_json'
    ];

    protected $casts = [
        'registration_date' => 'date:Y-m-d',
        'aadhaar_verified' => 'boolean',
        'ekyc_verified' => 'boolean',
        'primary_business_place' => 'array',
        'additional_business_places' => 'array',
        'activity_codes_json' => 'array',
        'gstin_hsn_codes' => 'array',
        'gstin_sac_code' => 'array',
        'members_json' => 'array',
        'filing_status_json' => 'array',
        'filing_gaps_json' => 'array',
        'goods_services_json' => 'array',
        'banks_json' => 'array',
        'metadata_json' => 'array',
        'http_response_code' => 'integer',
        'result_code' => 'integer',
        'bank_count' => 'integer',
        'total_months_available' => 'integer',
        'gstr1_filed_months' => 'integer',
        'gstr3b_filed_months' => 'integer',
        'delayed_filings' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(BusinessUser::class, 'user_id', 'user_id');
    }
    public function businessProfiles()
    {
        return $this->hasMany(BusinessProfile::class, 'gst_id', 'gst_id');
    }

    public function toSimpleArray()
    {
        $primary = $this->primary_business_place ?? [];
        $adr = is_string($primary['adr'] ?? null) ? explode(',', $primary['adr']) : ($primary['adr'] ?? []);
        $pan = $this->pan_no ?: (strlen($this->gstin ?? '') === 15 ? substr($this->gstin, 2, 10) : 'N/A');

        return [
            'gst_id' => $this->gst_id,
            'gstin' => $this->gstin ?: 'N/A',
            'pan' => $pan,
            'trade_name' => $this->trade_name ?: 'N/A',
            'legal_name' => $this->legal_name ?: 'N/A',
            'business_type' => $this->activity_codes_json ?? 'N/A',
            'constitution_type' => $this->constitution_type ?: 'N/A',
            'status' => $this->gst_status ?: 'N/A',
            'registered_address' => [
                'type' => $primary['ntr'] ?? null,
                'address_line_1' => $adr[0] ?? null,
                'address_line_2' => $adr[1] ?? null,
                'address_line_3' => $adr[2] ?? null,
                'state' => $primary['st'] ?? null,
                'city' => $primary['ct'] ?? null,
                'pin_code' => $primary['pn'] ?? null,
            ],
            'registration_date' => $this->registration_date
                ? Carbon::parse($this->registration_date)->format('Y-m-d')
                : 'N/A',
        ];
    }

    public function GstdataArray()
    {
        $primary = $this->primary_business_place ?? [];
        $adr = is_string($primary['adr'] ?? null) ? explode(',', $primary['adr']) : ($primary['adr'] ?? []);

        return [
            'gst_id' => $this->gst_id,
            'gstin' => $this->gstin ?: 'N/A',
            'legal_name' => $this->legal_name ?: 'N/A',
            'mobile' => $this->contacted_mobile ?: 'N/A',
            'email' => $this->contacted_email ?: 'N/A',
            'registered_address' => [
                'type' => $primary['ntr'] ?? null,
                'address_line_1' => $adr[0] ?? null,
                'address_line_2' => $adr[1] ?? null,
                'address_line_3' => $adr[2] ?? null,
                'state' => $primary['st'] ?? null,
                'city' => $primary['ct'] ?? null,
                'pin_code' => $primary['pn'] ?? null,
            ],
        ];
    }
}
