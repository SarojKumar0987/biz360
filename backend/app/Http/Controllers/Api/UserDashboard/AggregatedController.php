<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Models\{AccountAggregatorReport, Consent, BankAccountVerification};
use Illuminate\Support\Facades\{Log, Http, Storage, Validator};
use App\Helpers\Validation\AggregatedValidator;
use App\Helpers\ThirdParty\KycHelper;
use Exception;
use App\Http\Traits\AuthenticatesBusiness;

class AggregatedController extends Controller
{
    use AuthenticatesBusiness;
    /**
     * Fetch all Account Aggregator institutions (Digitap)
     */
    public function getInstitutions(Request $request)
    {
        $authUser = $request->user();
        if (!$authUser) {
            return HttpStatus::unauthorized("Unauthorized user.");
        }

        $clientId     = config('services.digitap.client_id');
        $clientSecret = config('services.digitap.client_secret');
        $baseUrl      = rtrim(config('services.digitap.base_url'), '/');

        if (!$clientId || !$clientSecret || !$baseUrl) {
            return HttpStatus::badRequest("Digitap credentials missing.");
        }

        try {
            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withBasicAuth($clientId, $clientSecret)
                ->timeout(30)
                ->get($baseUrl . '/bank-data/institutions?type=Statement');

            if ($response->failed()) {
                Log::error('Digitap Institutions API failed', [
                    'status' => $response->status(),
                    'body'   => $response->body()
                ]);

                return HttpStatus::badGateway('Failed to fetch institutions.');
            }

            $institutions = $response->json();

            // Return full data (no mapping)
            return HttpStatus::success("AA institutions fetched successfully.", [
                'data' => $institutions,
            ]);
        } catch (Exception $e) {
            Log::error('Digitap Institutions Exception', [
                'error' => $e->getMessage()
            ]);

            return HttpStatus::serverError('Failed to fetch institutions.');
        }
    }

    /**
     * Generate Account Aggregator URL
     */
    public function generateAADataUrl(Request $request, $businessId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        try {
            $validation = AggregatedValidator::validateGenerateUrl($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }
            $phone         = $request->phone;
            $aaVendor      = strtolower($request->aa_name);
            $institutionId = $request->institution_id;
            $returnUrl     = $request->return_url;

            $clientId     = config('services.digitap.client_id');
            $clientSecret = config('services.digitap.client_secret');
            $baseUrl      = rtrim(config('services.digitap.base_url'), '/');
            $consentDays  = config('services.digitap.consent_valid_days', 30);

            if (!$clientId || !$clientSecret || !$baseUrl) {
                return HttpStatus::badRequest("Digitap credentials missing.");
            }

            $expiry = now()->addDays($consentDays)->format('Y-m-d');

            $payload = [
                'client_ref_num'      => $businessId,
                'txn_completed_cburl' => url('/api/get_aa_callback'),
                'destination'         => 'accountaggregator',
                'acceptance_policy'   => 'atLeastOneTransactionInRange',
                'return_url'          => $returnUrl,
                'mobile_num'          => $phone,
                'aa_vendor'           => $aaVendor,
                'institution_id'      => $institutionId,
                'consent_request'     => [
                    [
                        'fetch_type' => 'ONETIME',
                        'fi_types'   => ['DEPOSIT'],
                        'purpose'    => ['code' => '103', 'text' => 'Aggregated statement'],
                    ],
                    [
                        'fetch_type' => 'PERIODIC',
                        'fi_types'   => ['DEPOSIT'],
                        'purpose'    => ['code' => '104', 'text' => 'Account Monitoring'],
                    ],
                ],
            ];

            Log::channel('aa_callbacks')->info('AA Generate Payload', $payload);

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withBasicAuth($clientId, $clientSecret)
                ->asJson()
                ->timeout(45)
                ->post("$baseUrl/bank-data/generateurl", $payload);

            if ($response->failed()) {
                Log::channel('aa_callbacks')->error('AA Generate API Error', ['body' => $response->body()]);
                return HttpStatus::badGateway("Digitap API Error");
            }

            $data = $response->json();

            if (empty($data['url']) || empty($data['request_id'])) {
                return HttpStatus::badGateway("Invalid Digitap response.");
            }

            $consent = Consent::create([
                'business_id'  => $businessId,
                'aa_vendor'    => $aaVendor,
                'consent_type' => 'both',
                'status'       => 'pending',
                'valid_from'   => now(),
                'valid_to'     => $expiry,
            ]);

            $aaReport = AccountAggregatorReport::create([
                'business_id'      => $businessId,
                'consent_id'       => $consent->consent_id,
                'aa_vendor'        => $aaVendor,
                'purpose'          => 'bank',
                'fetch_status'     => 'pending',
                'report_data'      => [],
                'call_report_data' => [],
                'consent_expiry'   => $expiry,
            ]);

            return HttpStatus::success("AA URL generated successfully.", [
                'consent_id' => $consent->consent_id,
                'report_id'  => $aaReport->report_id,
                'url'        => $data['url'],
                'request_id' => $data['request_id'],
                'expires'    => $data['expires'] ?? $expiry,
            ]);
        } catch (Exception $e) {
            Log::channel('aa_callbacks')->error("AA Generate Exception", ['error' => $e->getMessage()]);
            return HttpStatus::serverError("AA Generate URL failed.");
        }
    }

    /**
     * Handle Account Aggregator Callback (Full Report)
     */
    public function handleAACallbackFull(Request $request)
    {
        try {
            $payload = json_decode($request->getContent(), true);
            if (!$payload) {
                $payload = $request->all();
            }

            Log::channel('aa_callbacks')->info('AA Callback Received', $payload);

            if (empty($payload)) {
                return HttpStatus::badRequest('Empty callback payload.');
            }

            $clientRef = $payload['client_ref_num'] ?? null;
            if (!$clientRef) {
                return HttpStatus::badRequest('Missing client_ref_num.');
            }

            // Find latest AA report for business
            $aaReport = AccountAggregatorReport::where('business_id', $clientRef)
                ->latest()
                ->first();

            if (!$aaReport) {
                return HttpStatus::notFound("AA report not found.");
            }

            // Find related consent
            $consent = Consent::where('consent_id', $aaReport->consent_id)->first();

            $clientId     = config('services.digitap.client_id');
            $clientSecret = config('services.digitap.client_secret');
            $baseUrl      = rtrim(config('services.digitap.base_url'), '/');

            if (!$clientId || !$clientSecret || !$baseUrl) {
                return HttpStatus::badRequest("Digitap credentials missing.");
            }

            $txnId = $payload['txn_id'] ?? null;
            $bankData = [];

            if ($txnId) {
                try {
                    /** @var \Illuminate\Http\Client\Response $response */
                    $response = Http::withBasicAuth($clientId, $clientSecret)
                        ->timeout(30)
                        ->acceptJson()
                        ->post($baseUrl . '/bank-data/retrievereport', [
                            'txn_id'         => $txnId,
                            'report_type'    => 'json',
                            'report_subtype' => 'type1',
                        ]);

                    if ($response->successful()) {
                        $bankData = $response->json();
                    } else {
                        Log::channel('aa_callbacks')->error('Retrieve Report Failed', [
                            'status' => $response->status(),
                            'body'   => $response->body(),
                        ]);

                        $bankData = [
                            'error' => true,
                            'body'  => $response->body(),
                        ];
                    }
                } catch (Exception $e) {
                    Log::channel('aa_callbacks')->error('Retrieve Report Exception', [
                        'error' => $e->getMessage(),
                    ]);

                    $bankData = [
                        'error'     => true,
                        'exception' => $e->getMessage(),
                    ];
                }
            }

            $numbers = [];
            if (!empty($bankData['banks'])) {
                foreach ($bankData['banks'] as $bank) {
                    foreach ($bank['accounts'] ?? [] as $acc) {
                        if (!empty($acc['account_number'])) {
                            $clean = preg_replace('/\D/', '', $acc['account_number']);
                            if (strlen($clean) >= 4) {
                                $numbers[] = substr($clean, -4);
                            }
                        }
                    }
                }
            }

            $numbers = array_unique($numbers);
            $status = strtoupper($payload['status'] ?? 'FAILED');

            $fetchStatus = in_array($status, ['SUCCESS', 'COMPLETED'])
                ? 'success'
                : 'failed';

            $finalData = array_merge($payload, [
                'bank_data' => $bankData,
            ]);

            $aaReport->update([
                'call_report_data' => [
                    'received_at' => now()->toDateTimeString(),
                    'callback'    => $payload,
                    'bank_data'   => $bankData,
                ],
                'fetch_status'    => $fetchStatus,
                'report_data'     => $finalData,
                'linked_accounts' => count($numbers),
                'fetch_date'      => now(),
            ]);

            if ($consent) {
                $consent->update([
                    'status' => $fetchStatus === 'success' ? 'approved' : 'rejected',
                ]);
            }

            Log::channel('aa_callbacks')->info('AA Callback Processed', [
                'report_id'  => $aaReport->report_id,
                'consent_id' => $consent->consent_id ?? null,
                'status'     => $fetchStatus,
            ]);

            return HttpStatus::success("AA callback processed successfully.");
        } catch (Exception $e) {
            Log::channel('aa_callbacks')->error("AA Callback Error", [
                'error' => $e->getMessage(),
            ]);

            return HttpStatus::serverError("Failed to process AA callback.");
        }
    }

    public function checkAAStatus(Request $request, $businessId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        // Validate input
        $validator = Validator::make($request->all(), [
            'request_id' => 'required|string',
        ], [
            'request_id.required' => 'Request ID is required.',
            'request_id.string'   => 'Request ID must be a valid string.',
        ]);

        if ($validator->fails()) {
            return HttpStatus::badRequest($validator->errors()->first());
        }

        try {
            // Fetch latest AA report
            $aaReport = AccountAggregatorReport::where('business_id', $businessId)
                ->latest('created_at')
                ->first();

            if (!$aaReport) {
                return HttpStatus::notFound("No AA report found for business_id {$businessId}.");
            }

            // Decode stored call_report_data safely
            $reportData = [];

            if (!empty($aaReport->call_report_data)) {
                if (is_string($aaReport->call_report_data)) {
                    $reportData = json_decode($aaReport->call_report_data, true);

                    if (json_last_error() !== JSON_ERROR_NONE) {
                        Log::channel('aa_callbacks')->error('Invalid JSON in call_report_data', [
                            'business_id' => $businessId,
                            'report_id'   => $aaReport->report_id,
                            'raw_data'    => $aaReport->call_report_data,
                        ]);
                        $reportData = [];
                    }
                } elseif (is_array($aaReport->call_report_data)) {
                    $reportData = $aaReport->call_report_data;
                }
            }

            // Read request_id from callback (force string)
            $storedRequestId = (string) ($reportData['callback']['request_id'] ?? '');

            // Log comparison
            Log::channel('aa_callbacks')->info('AA Request ID comparison', [
                'business_id'       => $businessId,
                'input_request_id'  => (string) $request->request_id,
                'stored_request_id' => $storedRequestId,
            ]);

            if (empty($storedRequestId) || $storedRequestId !== (string) $request->request_id) {

                Log::channel('aa_callbacks')->warning('AA Request ID mismatch', [
                    'business_id'       => $businessId,
                    'input_request_id'  => (string) $request->request_id,
                    'stored_request_id' => $storedRequestId,
                    'callback_data'     => $reportData['callback'] ?? [],
                ]);

                return HttpStatus::badRequest("Request ID does not match the existing AA report.");
            }

            // Digitap credentials
            $clientId     = config('services.digitap.client_id');
            $clientSecret = config('services.digitap.client_secret');
            $baseUrl      = rtrim(config('services.digitap.base_url'), '/');

            if (!$clientId || !$clientSecret || !$baseUrl) {
                return HttpStatus::badRequest("Digitap credentials missing.");
            }

            $payload = [
                'request_id' => (string) $request->request_id,
                'is_test'    => true,
            ];

            Log::channel('aa_callbacks')->info('AA Status Check Payload', [
                'business_id' => $businessId,
                'payload'     => $payload,
            ]);

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withBasicAuth($clientId, $clientSecret)
                ->asJson()
                ->timeout(30)
                ->post("{$baseUrl}/bank-data/statuscheck", $payload);

            if ($response->failed()) {
                Log::channel('aa_callbacks')->error('AA Status API Error', [
                    'business_id' => $businessId,
                    'status'      => $response->status(),
                    'body'        => $response->body(),
                ]);

                return HttpStatus::badGateway("Digitap status API failed.");
            }

            $data = $response->json();

            return HttpStatus::success("AA status fetched successfully.", [
                'report_id'  => $aaReport->report_id,
                'request_id' => (string) $request->request_id,
                'data'       => $data,
            ]);
        } catch (\Throwable $e) {

            Log::channel('aa_callbacks')->error("AA Status Exception", [
                'business_id' => $businessId,
                'request_id'  => $request->request_id ?? null,
                'error'       => $e->getMessage(),
            ]);

            return HttpStatus::serverError("AA status check failed.");
        }
    }

    /**
     * View AA Callback Fields
     */
    public function viewAACallbackFields(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Fetch the AA report
            $aaReport = AccountAggregatorReport::where('business_id', $businessId)->first();

            if (!$aaReport) {
                return HttpStatus::notFound("No AA report found for business_id {$businessId}.");
            }

            // Decode call_report_data safely if it's JSON
            $callReportData = $aaReport->call_report_data;
            if (is_string($callReportData)) {
                $callReportData = json_decode($callReportData, true);
            }
            $callReportData = is_array($callReportData) ? $callReportData : [];

            // Extract callback_payload safely
            $callbackPayload = $callReportData['callback_payload'] ?? [];

            if (!is_array($callbackPayload)) {
                $callbackPayload = [];
            }

            // Extract required fields safely
            $txnId     = $callbackPayload['txn_id'] ?? $callbackPayload['transaction_id'] ?? null;
            $status    = $callbackPayload['status'] ?? ($callbackPayload['data']['status'] ?? null);
            $requestId = $callbackPayload['request_id'] ?? $callbackPayload['client_ref_num'] ?? null;

            return HttpStatus::success("Callback fields retrieved successfully.", [
                'business_id' => $businessId,
                'txn_id'      => $txnId,
                'status'      => $status,
                'request_id'  => $requestId,
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError("Failed to retrieve callback fields." . $e->getMessage());
        }
    }

    /**
     * Retrieve AA Report
     */
    public function getAAReportsByBusiness(Request $request, $businessId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        try {
            // Fetch latest AA report
            $aaReport = AccountAggregatorReport::where('business_id', $businessId)
                ->latest('created_at')
                ->first();

            if (!$aaReport) {
                return HttpStatus::notFound("No AA report found for this business.");
            }

            /* ---------- Safe JSON decode ---------- */
            $raw = $aaReport->call_report_data;

            if (is_string($raw)) {
                $data = json_decode($raw, true) ?? [];
            } elseif (is_array($raw)) {
                $data = $raw;
            } else {
                $data = (array) $raw;
            }

            $banks = [];
            $bankList = $data['bank_data']['banks'] ?? [];

            foreach ($bankList as $bank) {

                $bankName = $bank['bank']
                    ?? $bank['bank_name']
                    ?? $bank['bankName']
                    ?? null;

                if (!empty($bank['accounts']) && is_array($bank['accounts'])) {
                    foreach ($bank['accounts'] as $acc) {

                        $rawAcc = $acc['account_number']
                            ?? $acc['accountNumber']
                            ?? $acc['account']
                            ?? null;

                        if (!$rawAcc) continue;

                        $clean = preg_replace('/\D/', '', $rawAcc);
                        $masked = "XXXXXX" . substr($clean, -4);

                        $banks[] = [
                            "bank_name"      => $bankName,
                            "account_type"   => isset($acc['account_type']) ? strtoupper($acc['account_type']) : null,
                            "account_number" => $masked,
                            "ifsc_code"      => $acc['ifsc_code'] ?? $acc['ifsc'] ?? null,
                            "account_status" => isset($acc['status']) ? strtoupper($acc['status']) : null,
                        ];
                    }
                }
            }

            return HttpStatus::success("AA report fetched successfully.", [
                "report_id"        => $aaReport->report_id,
                "business_id"      => $aaReport->business_id,
                "consent_id"       => $aaReport->consent_id,
                "aa_vendor"        => $aaReport->aa_vendor,
                "purpose"          => $aaReport->purpose,
                "fetch_status"     => $aaReport->fetch_status,
                "call_report_data" => $data['callback'] ?? $data,
                "banks"            => $banks
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError("Unable to fetch AA report. " . $e->getMessage());
        }
    }


    /**
     * Match AA Bank Account & Verify via Penny Drop
     */
    public function matchAndVerifyAccountSingle(Request $request, $businessId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        try {
            $validation = AggregatedValidator::validateBankAccountMatch($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            $inputAccountNo = preg_replace('/\D/', '', $request->account_no_full);

            if (strlen($inputAccountNo) < 4) {
                return HttpStatus::badRequest("Invalid account number.");
            }

            $inputLastFour = substr($inputAccountNo, -4);

            $legalName = trim($business->business_name ?? '');
            if (!$legalName) {
                return HttpStatus::unprocessableEntity("Business legal name not found.");
            }

            $aaReport = AccountAggregatorReport::where('business_id', $businessId)
                ->whereIn('fetch_status', ['success', 'completed'])
                ->latest('fetch_date')
                ->first();

            if (!$aaReport) {
                return HttpStatus::unprocessableEntity("No completed AA report found.");
            }

            $decoded = is_string($aaReport->report_data)
                ? json_decode($aaReport->report_data, true)
                : $aaReport->report_data;

            if (!is_array($decoded)) {
                return HttpStatus::unprocessableEntity("Invalid AA report format.");
            }

            $banks = data_get($decoded, 'bank_data.banks')
                ?? data_get($decoded, 'report_data.bank_data.banks')
                ?? [];

            if (empty($banks)) {
                return HttpStatus::unprocessableEntity("No bank data found in AA report.");
            }

            $cleanLegal = $this->normalizeCompanyName($legalName);

            $matched        = null;
            $bankName       = null;
            $accountType    = null;
            $accountMatched = false;
            $nameMatched    = false;

            foreach ($banks as $bank) {

                $bankName = $bank['bank'] ?? null;

                foreach ($bank['accounts'] ?? [] as $account) {

                    $rawAcc = trim($account['account_number'] ?? '');
                    if (!$rawAcc) continue;

                    $cleanAA = preg_replace('/\D/', '', $rawAcc);

                    if (substr($cleanAA, -4) !== $inputLastFour) continue;

                    $accountMatched = true;

                    $holder = trim(data_get($account, 'customer_info.holders.0.name', ''));

                    if (!$holder) continue;

                    $cleanHolder = $this->normalizeCompanyName($holder);

                    if (
                        str_contains($cleanHolder, $cleanLegal) ||
                        str_contains($cleanLegal, $cleanHolder)
                    ) {
                        $nameMatched = true;

                        $matched = [
                            'ifsc'   => $account['ifsc_code'] ?? null,
                            'number' => $rawAcc,
                            'name'   => $holder
                        ];

                        $accountType = strtoupper($account['account_type'] ?? 'SAVINGS');
                        break 2;
                    }
                }
            }

            if (!$accountMatched) {
                return HttpStatus::unprocessableEntity("Please enter a valid account number.");
            }

            if (!$nameMatched) {
                return HttpStatus::unprocessableEntity("Account holder name does not match business legal name.");
            }

            $pennyDrop = KycHelper::verifyBank(
                $legalName,
                $inputAccountNo,
                $matched['ifsc']
            );

            $isVerified = (bool) ($pennyDrop['is_verified'] ?? false);
            $remark     = $pennyDrop['message'] ?? 'Verification failed';

            $verification = BankAccountVerification::updateOrCreate(
                [
                    'business_id'     => $businessId,
                    'account_no_full' => $inputAccountNo,
                ],
                [
                    'ifsc'                => $matched['ifsc'],
                    'bank_name'           => $bankName,
                    'account_no_masked'   => $inputLastFour,
                    'account_holder_name' => $matched['name'],
                    'matched_account_no'  => $matched['number'],
                    'verification_status' => $isVerified ? 'success' : 'failed',
                    'verified_at'         => $isVerified ? now() : null,
                    'remarks'             => $remark,
                ]
            );

            if ($isVerified) {
                $business->update([
                    'primary_bank_name'         => $bankName,
                    'primary_bank_ifsc'         => $matched['ifsc'],
                    'primary_bank_account_no'   => $inputAccountNo,
                    'primary_bank_account_type' => $accountType,
                    'verified'                  => true,
                ]);

                return HttpStatus::success("Profile & Bank Verification Successful.", [
                    "business_id"     => $businessId,
                    "verification_id" => $verification->verification_id,
                    "bank_name"       => $bankName,
                    "ifsc"            => $matched['ifsc'],
                    "remarks"         => $remark,
                ]);
            }

            return HttpStatus::paymentRequired("Profile & Bank Verification Failed.", [
                "business_id"     => $businessId,
                "verification_id" => $verification->verification_id,
                "remarks"         => $remark,
            ]);
        } catch (\Throwable $e) {
            Log::error("AA Verify Error", ["error" => $e->getMessage()]);
            return HttpStatus::serverError("Server error during account verification.");
        }
    }

    /**
     * Normalize Legal Names
     */
    public function normalizeCompanyName($name)
    {
        if (!$name) return '';

        $name = strtolower(trim($name));
        $name = preg_replace('/\b(pvt|private)\b/i', 'pvt', $name);
        $name = preg_replace('/\b(ltd|limited)\b/i', 'ltd', $name);
        $name = str_replace('.', '', $name);
        $name = preg_replace('/\s+/', ' ', $name);

        return trim($name);
    }

    /**
     * Retrieve a bank account verification record by ID.
     */
    public function getBankVerification(Request $request, $businessId)
    {
        $business = $this->getAuthenticatedBusiness($request, $businessId);
        if ($business instanceof \Illuminate\Http\JsonResponse) {
            return $business;
        }

        try {
            // Fetch the verification record
            $verification = BankAccountVerification::where('business_id', $business->business_id)->first();

            if (!$verification) {
                return HttpStatus::notFound("Verification record not found.");
            }

            return HttpStatus::success(
                "Bank verification record retrieved successfully.",
                $verification->toArray()
            );
        } catch (Exception $e) {
            return HttpStatus::serverError("Server Error: " . $e->getMessage());
        }
    }

    /**
     * Update Business Proofs
     */
    public function updateBusinessProofs(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Trim other inputs once
            $request->merge(array_map('trim', $request->only(['remarks'])));

            // Validate input files and remarks
            $validation = AggregatedValidator::BusinessProof($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            // Fetch latest bank account verification
            $verification = BankAccountVerification::where('business_id', $business->business_id)
                ->latest()
                ->first();

            if (!$verification) {
                return HttpStatus::notFound("Bank account verification record not found.");
            }

            if ($verification->verification_status === 'success') {
                return HttpStatus::badRequest(
                    "Bank account is already verified. Proof update is not allowed."
                );
            }

            $dataToUpdate = [];

            // Handle GST proof upload
            if ($request->hasFile('gst_proof')) {
                if (!empty($business->gst_proof) && Storage::disk('public')->exists($business->gst_proof)) {
                    Storage::disk('public')->delete($business->gst_proof);
                }

                $dataToUpdate['gst_proof'] = $request->file('gst_proof')->store(
                    "gst_proof/{$business->business_id}",
                    'public'
                );
            }

            // Handle account proof upload
            if ($request->hasFile('account_proof')) {
                if (!empty($business->account_proof) && Storage::disk('public')->exists($business->account_proof)) {
                    Storage::disk('public')->delete($business->account_proof);
                }

                $dataToUpdate['account_proof'] = $request->file('account_proof')->store(
                    "account_proof/{$business->business_id}",
                    'public'
                );
            }

            // Update remarks if provided
            if ($request->filled('remarks')) {
                $dataToUpdate['remarks'] = $request->remarks;
            }

            // Update business record
            $business->update($dataToUpdate);
            $business->refresh();

            // Update verification status to pending
            $verification->update([
                'verification_status' => 'pending',
                'remarks'             => $request->remarks ?? $verification->remarks,
            ]);

            return HttpStatus::success("Business proofs uploaded successfully.", [
                'business_id'         => $business->business_id,
                'gst_proof'           => $business->gst_proof ? asset('storage/' . $business->gst_proof) : null,
                'account_proof'       => $business->account_proof ? asset('storage/' . $business->account_proof) : null,
                'remarks'             => $business->remarks,
                'verification_status' => $verification->verification_status,
            ]);
        } catch (Exception $e) {
            Log::error('Business Proof Upload Error', [
                'business_id' => $request->business_id ?? null,
                'error'       => $e->getMessage(),
                'line'        => $e->getLine(),
            ]);

            return HttpStatus::serverError("Server Error: " . $e->getMessage());
        }
    }
}
