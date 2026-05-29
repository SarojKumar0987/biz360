<?php

namespace App\Helpers\Gst;

use App\Models\GstDetails;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Carbon\Carbon;

class GstHelper
{
    /**
     * Fetch GST data (DB → API fallback)
     */
    public static function fetchGst(string $userId, string $gstin): GstDetails
    {
        // Remove the integer casting - user_id should be UUID string
        $userId = trim($userId);
        $gstin = strtoupper(trim($gstin));

        if (!self::validateGstin($gstin)) {
            throw new \InvalidArgumentException('Invalid GSTIN format');
        }

        $clientRef = 'ref_' . Str::ulid();
        $url = rtrim(config('services.digitap.base_url', ''), '/') . '/validation/kyb/v1/gstadvanced';

        /** @var \Illuminate\Http\Client\Response $response */
        $response = Http::withBasicAuth(
            config('services.digitap.client_id', ''),
            config('services.digitap.client_secret', '')
        )
            ->timeout(30)
            ->post($url, [
                'client_ref_num' => $clientRef,
                'gstin' => $gstin
            ]);

        if ($response->failed()) {
            throw new \Exception("API request failed: " . $response->body());
        }

        $respBody = $response->json();
        $tax = $respBody['result']['taxpayerDetails'] ?? [];
        $returnDetails = $respBody['result']['taxpayerReturnDetails'] ?? [];
        $businessPlaces = $respBody['result']['business_places'] ?? [];
        $goodsServices = $respBody['result']['goods_service'] ?? [];
        $filingStatus = $returnDetails['filingStatus'] ?? [];

        $filingCollection = collect($filingStatus);
        $totalMonths = $filingCollection->pluck('fy')->filter()->unique()->count() * 12;
        $gstr1Count = $filingCollection->where('rtntype', 'GSTR1')->where('status', 'Filed')->count();
        $gstr3bCount = $filingCollection->where('rtntype', 'GSTR3B')->where('status', 'Filed')->count();
        $delayedCount = $filingCollection->where('is_delayed', true)->count();

        $formatDate = fn($d) => ($d && strtolower($d) !== 'na') ? Carbon::parse(str_replace('/', '-', $d))->toDateString() : null;
        $panNo = $tax['pan'] ?? (strlen($gstin) === 15 ? substr($gstin, 2, 10) : null);

        $data = [
            'user_id' => $userId,
            'gstin' => $gstin,
            'http_response_code' => $response->status(),
            'client_ref_num' => $respBody['client_ref_num'] ?? $clientRef,
            'request_id' => $respBody['request_id'] ?? null,
            'result_code' => $respBody['result_code'] ?? null,
            'pan_no' => $panNo,
            'legal_name' => $tax['lgnm'] ?? null,
            'trade_name' => $tax['tradeNam'] ?? null,
            'registration_date' => $formatDate($tax['rgdt'] ?? null),
            'gst_status' => $tax['sts'] ?? null,
            'taxpayer_type' => $tax['dty'] ?? null,
            'primary_business_place' => !empty($businessPlaces['pradr']) ? json_encode($businessPlaces['pradr']) : null,
            'additional_business_places' => !empty($businessPlaces['adadr']) ? json_encode($businessPlaces['adadr']) : null,
            'mandated_einvoice' => $tax['mandatedeInvoice'] ?? 'No',
            'einvoice_enabled' => $tax['einvoiceStatus'] ?? 'No',
            'is_field_visit_done' => $tax['isFieldVisitConducted'] ?? 'No',
            'contacted_name' => $tax['contacted']['name'] ?? null,
            'contacted_mobile' => $tax['contacted']['mobNum'] ?? null,
            'contacted_email' => $tax['contacted']['email'] ?? null,
            'aadhaar_verified' => ($tax['adhrVFlag'] ?? 'No') === 'Yes',
            'ekyc_verified' => ($tax['ekycVFlag'] ?? 'No') === 'Yes',
            'constitution_type' => $tax['ctb'] ?? null,
            'jurisdiction_ctj' => $tax['ctj'] ?? null,
            'jurisdiction_stj' => $tax['stj'] ?? null,
            'aggregate_turnover' => $tax['aggreTurnOver'] ?? null,
            'aggregate_turnover_fy' => $tax['aggreTurnOverFY'] ?? null,
            'percentage_tax_paid_cash' => $tax['percentTaxInCash'] ?? null,
            'activity_codes_json' => !empty($tax['nba']) ? json_encode($tax['nba']) : null,
            'gstin_hsn_codes' => !empty($goodsServices['hsn']) ? json_encode($goodsServices['hsn']) : null,
            'gstin_sac_code' => !empty($goodsServices['bzsdtls']) ? json_encode($goodsServices['bzsdtls']) : null,
            'members_json' => !empty($tax['mbr']) ? json_encode($tax['mbr']) : null,
            'filing_status_json' => !empty($filingStatus) ? json_encode($filingStatus) : null,
            'filing_gaps_json' => !empty($returnDetails['gst_filing_gap']) ? json_encode($returnDetails['gst_filing_gap']) : null,
            'goods_services_json' => !empty($goodsServices) ? json_encode($goodsServices) : null,
            'total_months_available' => $totalMonths,
            'gstr1_filed_months' => $gstr1Count,
            'gstr3b_filed_months' => $gstr3bCount,
            'delayed_filings' => $delayedCount,
            'bank_validation_status' => $tax['bankValidationStatus'] ?? null,
            'bank_count' => $tax['bankCount'] ?? 0,
            'banks_json' => !empty($tax['banks']) ? json_encode($tax['banks']) : null,
            'metadata_json' => json_encode([
                'source' => 'digitap_api',
                'fetched_at' => now()->toDateTimeString(),
            ]),
        ];

        try {
            $existing = GstDetails::where('gstin', $gstin)->first();

            if ($existing) {
                $existing->update($data);
                $gstDetails = $existing;
            } else {
                // Create new record
                $gstDetails = GstDetails::create($data);
            }
            return $gstDetails;
        } catch (\Exception $e) {
            throw new \Exception("Failed to save GST data: " . $e->getMessage(), $e->getCode(), $e);
        }
    }

    /**
     * Validate GSTIN format
     */
    private static function validateGstin(string $gstin): bool
    {
        return preg_match('/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/', $gstin);
    }
}
