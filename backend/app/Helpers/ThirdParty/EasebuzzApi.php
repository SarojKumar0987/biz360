<?php

namespace App\Helpers\ThirdParty;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Helpers\Response\HttpStatus;
use Illuminate\Support\Str;


class EasebuzzApi
{
    public static function OnBoarding(array $payload)
    {
        try {
            Log::channel('bharat_connect')->info('========== EASEBUZZ API CALL ==========');
            Log::channel('bharat_connect')->info('FUNCTION: OnBoarding');
            Log::channel('bharat_connect')->info('TIMESTAMP: ' . now()->toDateTimeString());
            Log::channel('bharat_connect')->info('INPUT PAYLOAD: ' . json_encode($payload, JSON_PRETTY_PRINT));

            $baseUrl = rtrim(config('services.easebuzz.base_url'), '/');
            $key     = config('services.easebuzz.key');
            $salt    = config('services.easebuzz.salt');
            $ai_id   = config('services.easebuzz.ai_id');

            // Log configuration for debugging
            Log::channel('bharat_connect')->info('EASEBUZZ CONFIGURATION:');
            Log::channel('bharat_connect')->info('- base_url: ' . $baseUrl);
            Log::channel('bharat_connect')->info('- key: ' . ($key ? substr($key, 0, 5) . '...' : 'MISSING'));
            Log::channel('bharat_connect')->info('- ai_id: ' . ($ai_id ?? 'MISSING'));
            Log::channel('bharat_connect')->info('- salt_exists: ' . (!empty($salt) ? 'YES' : 'NO'));

            if (empty($key) || empty($salt) || empty($ai_id)) {
                $errorDetail = [
                    'key_empty' => empty($key),
                    'salt_empty' => empty($salt),
                    'ai_id_empty' => empty($ai_id)
                ];
                Log::channel('bharat_connect')->error('CONFIGURATION ERROR: ' . json_encode($errorDetail));
                return HttpStatus::serverError('EaseBuzz configuration is incomplete: ' . json_encode($errorDetail));
            }

            $business_name = trim($payload['business_name'] ?? '');
            $gstin         = trim($payload['gstin'] ?? '');

            if (empty($business_name) || empty($gstin)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: Business name and GSTIN are required');
                return HttpStatus::badRequest('Business name and GSTIN are required');
            }

            $business_name = trim(preg_replace('/\s+/', ' ', $business_name));
            $gstin = strtoupper(trim($gstin));

            // Generate hash for authorization
            $hashString = $key . '|' . $business_name . '|' . $gstin . '|' . $salt;
            $authorization = hash('sha512', $hashString);

            Log::channel('bharat_connect')->info('HASH GENERATION:');
            Log::channel('bharat_connect')->info('- hash_input_structure: key|business_name|gstin|salt');
            Log::channel('bharat_connect')->info('- business_name: ' . $business_name);
            Log::channel('bharat_connect')->info('- gstin: ' . $gstin);
            Log::channel('bharat_connect')->info('- hash_output: ' . substr($authorization, 0, 20) . '...');

            $requestPayload = [
                'key' => $key,
                'ai_id' => $ai_id,
                'email' => $payload['email'] ?? '',
                'phone' => $payload['phone'] ?? '',
                'business_name' => $business_name,
                'legal_name' => $payload['legal_name'] ?? $business_name,
                'gstin' => $gstin,
                'pan' => strtoupper(trim($payload['pan'] ?? '')),
                'address' => $payload['address'] ?? [],
                'allow_login_access' => $payload['allow_login_access'] ?? true,
                'is_sub_business' => $payload['is_sub_business'] ?? false,
                'entity_type' => $payload['entity_type'] ?? 'COMPANY',
                'push_to_nbbl' => $payload['push_to_nbbl'] ?? true,
                'default_b2b_id' => $payload['default_b2b_id'] ?? '',
                'verification_level' => $payload['verification_level'] ?? 3,
            ];

            if (!empty($payload['parent_business_id'])) {
                $requestPayload['parent_business_id'] = $payload['parent_business_id'];
            }

            $endpoint = $baseUrl . '/business_onboard/';

            Log::channel('bharat_connect')->info('API REQUEST:');
            Log::channel('bharat_connect')->info('- method: POST');
            Log::channel('bharat_connect')->info('- endpoint: ' . $endpoint);
            Log::channel('bharat_connect')->info('- headers: Content-Type: application/json, Authorization: [HIDDEN], Accept: application/json');
            Log::channel('bharat_connect')->info('- payload: ' . json_encode($requestPayload, JSON_PRETTY_PRINT));

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
                'Authorization' => $authorization,
                'Accept' => 'application/json'
            ])->post($endpoint, $requestPayload);

            $responseBody = $response->body();
            $responseData = $response->json();
            $responseStatus = $response->status();

            Log::channel('bharat_connect')->info('API RAW RESPONSE:');
            Log::channel('bharat_connect')->info('- status_code: ' . $responseStatus);
            Log::channel('bharat_connect')->info('- headers: ' . json_encode($response->headers()));
            Log::channel('bharat_connect')->info('- body: ' . $responseBody);
            Log::channel('bharat_connect')->info('- json: ' . json_encode($responseData, JSON_PRETTY_PRINT));

            if ($response->failed()) {
                $errorMessage = 'Easebuzz HTTP error';
                $errorDetails = $responseData;

                if (isset($responseData['message'])) {
                    $errorMessage = $responseData['message'];
                } elseif (isset($responseData['error'])) {
                    $errorMessage = $responseData['error'];
                }

                Log::channel('bharat_connect')->error('API HTTP ERROR: ' . $errorMessage);

                // Map HTTP status code to appropriate HttpStatus method
                return match ($responseStatus) {
                    400 => HttpStatus::badRequest($errorMessage, $errorDetails ?: []),
                    401 => HttpStatus::unauthorized($errorMessage),
                    403 => HttpStatus::forbidden($errorMessage),
                    404 => HttpStatus::notFound($errorMessage),
                    422 => HttpStatus::unprocessableEntity($errorMessage, $errorDetails['errors'] ?? []),
                    429 => HttpStatus::tooManyRequests($errorMessage),
                    default => HttpStatus::serverError($errorMessage . ' | Details: ' . json_encode($errorDetails))
                };
            }

            // Check for API-level errors (Easebuzz returns 200 but with success=false)
            if (isset($responseData['success']) && $responseData['success'] === false) {
                $errorMessage = $responseData['message'] ?? 'Easebuzz API error';
                Log::channel('bharat_connect')->error('API BUSINESS ERROR: ' . $errorMessage);
                return HttpStatus::badRequest($errorMessage, $responseData);
            }

            Log::channel('bharat_connect')->info('API SUCCESS:');
            Log::channel('bharat_connect')->info('- response_data: ' . json_encode($responseData, JSON_PRETTY_PRINT));
            Log::channel('bharat_connect')->info('==============================================');

            // Onboarding creates a new business → 201 Created
            return HttpStatus::created('Business onboarded successfully', $responseData);
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('========== EASEBUZZ API EXCEPTION ==========');
            Log::channel('bharat_connect')->error('EXCEPTION: ' . $e->getMessage());
            Log::channel('bharat_connect')->error('TRACE: ' . $e->getTraceAsString());
            Log::channel('bharat_connect')->error('============================================');

            return HttpStatus::serverError($e);
        }
    }

    public static function searchBusiness(array $payload)
    {
        try {
            Log::channel('bharat_connect')->info('========== EASEBUZZ API CALL ==========');
            Log::channel('bharat_connect')->info('FUNCTION: searchBusiness');
            Log::channel('bharat_connect')->info('TIMESTAMP: ' . now()->toDateTimeString());
            Log::channel('bharat_connect')->info('INPUT PAYLOAD: ' . json_encode($payload, JSON_PRETTY_PRINT));

            $baseUrl = rtrim(config('services.easebuzz.base_url'), '/');
            $key = config('services.easebuzz.key');
            $salt = config('services.easebuzz.salt');
            $ai_id = config('services.easebuzz.ai_id');

            Log::channel('bharat_connect')->info('EASEBUZZ CONFIGURATION:');
            Log::channel('bharat_connect')->info('- base_url: ' . $baseUrl);
            Log::channel('bharat_connect')->info('- key: ' . ($key ? substr($key, 0, 5) . '...' : 'MISSING'));
            Log::channel('bharat_connect')->info('- ai_id: ' . ($ai_id ?? 'MISSING'));
            Log::channel('bharat_connect')->info('- salt_exists: ' . (!empty($salt) ? 'YES' : 'NO'));

            if (!$baseUrl || !$key || !$salt) {
                $missing = [];
                if (!$baseUrl) $missing[] = 'base_url';
                if (!$key) $missing[] = 'key';
                if (!$salt) $missing[] = 'salt';
                $errorMsg = 'Easebuzz API configuration incomplete: missing ' . implode(', ', $missing);
                Log::channel('bharat_connect')->error('CONFIGURATION ERROR: ' . $errorMsg);
                return HttpStatus::serverError($errorMsg);
            }

            $searchTerm = trim($payload['searchTerm'] ?? '');
            if (empty($searchTerm)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: Search term is required');
                return HttpStatus::badRequest('Search term is required');
            }

            $searchParameter = $payload['searchParameter'] ?? 'GSTIN';
            $requestor_b2b_id = $payload['requestor_b2b_id'] ?? '';
            $searchOnBharatConnect = $payload['search_on_bharat_connect'] ?? true;

            // Generate hash
            $hashString = $key . '|' . $searchTerm . '|' . $salt;
            $authorization = hash('sha512', $hashString);

            Log::channel('bharat_connect')->info('HASH GENERATION:');
            Log::channel('bharat_connect')->info('- hash_input_structure: key|searchTerm|salt');
            Log::channel('bharat_connect')->info('- searchTerm: ' . $searchTerm);
            Log::channel('bharat_connect')->info('- hash_output: ' . substr($authorization, 0, 20) . '...');

            $requestPayload = [
                'key' => $key,
                'ai_id' => $ai_id,
                'search_parameter' => $searchParameter,
                'search_value' => $searchTerm,
                'requestor_b2b_id' => $requestor_b2b_id,
                'search_on_bharat_connect' => $searchOnBharatConnect,
            ];

            $endpoint = $baseUrl . '/business/search/';

            Log::channel('bharat_connect')->info('API REQUEST:');
            Log::channel('bharat_connect')->info('- method: POST');
            Log::channel('bharat_connect')->info('- endpoint: ' . $endpoint);
            Log::channel('bharat_connect')->info('- headers: Authorization: [HIDDEN], Accept: application/json, Content-Type: application/json');
            Log::channel('bharat_connect')->info('- payload: ' . json_encode($requestPayload, JSON_PRETTY_PRINT));

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Authorization' => $authorization,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->post($endpoint, $requestPayload);

            $responseBody = $response->body();
            $responseData = $response->json();
            $responseStatus = $response->status();

            Log::channel('bharat_connect')->info('API RAW RESPONSE:');
            Log::channel('bharat_connect')->info('- status_code: ' . $responseStatus);
            Log::channel('bharat_connect')->info('- headers: ' . json_encode($response->headers()));
            Log::channel('bharat_connect')->info('- body: ' . $responseBody);
            Log::channel('bharat_connect')->info('- json: ' . json_encode($responseData, JSON_PRETTY_PRINT));

            if ($response->failed()) {
                $errorMessage = 'Easebuzz HTTP error';
                $errorDetails = $responseData;

                if (isset($responseData['message'])) {
                    $errorMessage = $responseData['message'];
                } elseif (isset($responseData['error'])) {
                    $errorMessage = $responseData['error'];
                }

                Log::channel('bharat_connect')->error('API HTTP ERROR: ' . $errorMessage);

                return match ($responseStatus) {
                    400 => HttpStatus::badRequest($errorMessage, $errorDetails ?: []),
                    401 => HttpStatus::unauthorized($errorMessage),
                    403 => HttpStatus::forbidden($errorMessage),
                    404 => HttpStatus::notFound($errorMessage),
                    422 => HttpStatus::unprocessableEntity($errorMessage, $errorDetails['errors'] ?? []),
                    429 => HttpStatus::tooManyRequests($errorMessage),
                    default => HttpStatus::serverError($errorMessage . ' | Details: ' . json_encode($errorDetails))
                };
            }

            // If the API returns success=false inside 200 OK
            if (isset($responseData['success']) && $responseData['success'] === false) {
                $errorMessage = $responseData['message'] ?? 'Easebuzz API error';
                Log::channel('bharat_connect')->error('API BUSINESS ERROR: ' . $errorMessage);
                return HttpStatus::badRequest($errorMessage, $responseData);
            }

            Log::channel('bharat_connect')->info('API SUCCESS:');
            Log::channel('bharat_connect')->info('- response_data: ' . json_encode($responseData, JSON_PRETTY_PRINT));
            Log::channel('bharat_connect')->info('==============================================');

            // Return search results with 200 OK
            return HttpStatus::success(
                $responseData['message'] ?? 'Business search completed successfully',
                $responseData['data'] ?? []
            );
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('========== EASEBUZZ API EXCEPTION ==========');
            Log::channel('bharat_connect')->error('EXCEPTION: ' . $e->getMessage());
            Log::channel('bharat_connect')->error('TRACE: ' . $e->getTraceAsString());
            Log::channel('bharat_connect')->error('============================================');

            return HttpStatus::serverError($e);
        }
    }

    public static function MapBusiness(array $payload)
    {
        try {
            Log::channel('bharat_connect')->info('========== EASEBUZZ API CALL ==========');
            Log::channel('bharat_connect')->info('FUNCTION: MapBusiness');
            Log::channel('bharat_connect')->info('TIMESTAMP: ' . now()->toDateTimeString());
            Log::channel('bharat_connect')->info('INPUT PAYLOAD: ' . json_encode($payload, JSON_PRETTY_PRINT));

            $baseUrl = rtrim(config('services.easebuzz.base_url'), '/');
            $key     = trim(config('services.easebuzz.key'));
            $salt    = trim(config('services.easebuzz.salt'));
            $ai_id   = trim(config('services.easebuzz.ai_id'));

            Log::channel('bharat_connect')->info('EASEBUZZ CONFIGURATION:');
            Log::channel('bharat_connect')->info('- base_url: ' . $baseUrl);
            Log::channel('bharat_connect')->info('- key: ' . ($key ? substr($key, 0, 5) . '...' : 'MISSING'));
            Log::channel('bharat_connect')->info('- ai_id: ' . ($ai_id ?? 'MISSING'));
            Log::channel('bharat_connect')->info('- salt_exists: ' . (!empty($salt) ? 'YES' : 'NO'));

            if (!$baseUrl || !$key || !$salt || !$ai_id) {
                $missing = [];
                if (!$baseUrl) $missing[] = 'base_url';
                if (!$key) $missing[] = 'key';
                if (!$salt) $missing[] = 'salt';
                if (!$ai_id) $missing[] = 'ai_id';
                $errorMsg = 'Easebuzz API configuration incomplete: missing ' . implode(', ', $missing);
                Log::channel('bharat_connect')->error('CONFIGURATION ERROR: ' . $errorMsg);
                return HttpStatus::serverError($errorMsg);
            }

            $requestor_business_id    = $payload['requestor_business_id'] ?? '';
            $requestor_b2b_id         = $payload['requestor_b2b_id'] ?? '';
            $counterparty_business_id = $payload['counterparty_business_id'] ?? '';
            $counterparty_b2b_id      = $payload['counterparty_b2b_id'] ?? '';

            // Validate required fields: at least one identifier for each party
            if (empty($requestor_business_id) && empty($requestor_b2b_id)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: Requestor business ID or B2B ID is required');
                return HttpStatus::badRequest('Requestor business ID or B2B ID is required');
            }

            if (empty($counterparty_business_id) && empty($counterparty_b2b_id)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: Counterparty business ID or B2B ID is required');
                return HttpStatus::badRequest('Counterparty business ID or B2B ID is required');
            }

            $requestPayload = [
                "key"   => $key,
                "ai_id" => $ai_id,
                "requestor_business" => [
                    "requestor_business_id" => $requestor_business_id,
                    "requestor_b2b_id"     => $requestor_b2b_id
                ],
                "counterparty_business" => [
                    "counterparty_business_id" => $counterparty_business_id,
                    "counterparty_b2b_id"     => $counterparty_b2b_id,
                    "is_sub_counterparty"      => false
                ]
            ];

            // Hash required by Easebuzz
            $hashString = implode('|', [
                $key,
                $requestor_business_id,
                $requestor_b2b_id,
                '',  // empty field as per documentation
                $counterparty_business_id,
                $counterparty_b2b_id,
                '',  // empty field as per documentation
                $salt
            ]);

            $authorization = hash('sha512', $hashString);

            Log::channel('bharat_connect')->info('HASH GENERATION:');
            Log::channel('bharat_connect')->info('- hash_input_structure: key|requestor_business_id|requestor_b2b_id||counterparty_business_id|counterparty_b2b_id||salt');
            Log::channel('bharat_connect')->info('- requestor_business_id: ' . $requestor_business_id);
            Log::channel('bharat_connect')->info('- requestor_b2b_id: ' . $requestor_b2b_id);
            Log::channel('bharat_connect')->info('- counterparty_business_id: ' . $counterparty_business_id);
            Log::channel('bharat_connect')->info('- counterparty_b2b_id: ' . $counterparty_b2b_id);
            Log::channel('bharat_connect')->info('- hash_output: ' . substr($authorization, 0, 20) . '...');

            $endpoint = $baseUrl . '/business/map/';

            Log::channel('bharat_connect')->info('API REQUEST:');
            Log::channel('bharat_connect')->info('- method: POST');
            Log::channel('bharat_connect')->info('- endpoint: ' . $endpoint);
            Log::channel('bharat_connect')->info('- headers: Content-Type: application/json, Authorization: [HIDDEN]');
            Log::channel('bharat_connect')->info('- payload: ' . json_encode($requestPayload, JSON_PRETTY_PRINT));

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Content-Type'  => 'application/json',
                'Authorization' => $authorization
            ])->post($endpoint, $requestPayload);

            $responseBody = $response->body();
            $responseData = $response->json();
            $responseStatus = $response->status();

            Log::channel('bharat_connect')->info('API RAW RESPONSE:');
            Log::channel('bharat_connect')->info('- status_code: ' . $responseStatus);
            Log::channel('bharat_connect')->info('- headers: ' . json_encode($response->headers()));
            Log::channel('bharat_connect')->info('- body: ' . $responseBody);
            Log::channel('bharat_connect')->info('- json: ' . json_encode($responseData, JSON_PRETTY_PRINT));

            if ($response->failed()) {
                $errorMessage = 'Easebuzz HTTP error';
                $errorDetails = $responseData;

                if (isset($responseData['message'])) {
                    $errorMessage = $responseData['message'];
                } elseif (isset($responseData['error'])) {
                    $errorMessage = $responseData['error'];
                }

                Log::channel('bharat_connect')->error('API HTTP ERROR: ' . $errorMessage);

                return match ($responseStatus) {
                    400 => HttpStatus::badRequest($errorMessage, $errorDetails ?: []),
                    401 => HttpStatus::unauthorized($errorMessage),
                    403 => HttpStatus::forbidden($errorMessage),
                    404 => HttpStatus::notFound($errorMessage),
                    409 => HttpStatus::conflict($errorMessage, $errorDetails ?: []),
                    422 => HttpStatus::unprocessableEntity($errorMessage, $errorDetails['errors'] ?? []),
                    429 => HttpStatus::tooManyRequests($errorMessage),
                    default => HttpStatus::serverError($errorMessage . ' | Details: ' . json_encode($errorDetails))
                };
            }

            // Handle API-level errors (success = false)
            if (isset($responseData['success']) && $responseData['success'] === false) {
                $errorMessage = $responseData['message'] ?? 'Easebuzz API error';
                Log::channel('bharat_connect')->error('API BUSINESS ERROR: ' . $errorMessage);
                // Use conflict (409) for mapping failures, or badRequest if preferred
                return HttpStatus::conflict($errorMessage, $responseData);
            }

            Log::channel('bharat_connect')->info('API SUCCESS:');
            Log::channel('bharat_connect')->info('- response_data: ' . json_encode($responseData, JSON_PRETTY_PRINT));
            Log::channel('bharat_connect')->info('==============================================');

            // Mapping successful – 200 OK
            return HttpStatus::success(
                $responseData['message'] ?? 'Business mapped successfully',
                $responseData['data'] ?? []
            );
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('========== EASEBUZZ API EXCEPTION ==========');
            Log::channel('bharat_connect')->error('EXCEPTION: ' . $e->getMessage());
            Log::channel('bharat_connect')->error('TRACE: ' . $e->getTraceAsString());
            Log::channel('bharat_connect')->error('============================================');

            return HttpStatus::serverError($e);
        }
    }

    public static function AddAddress(array $payload)
    {
        try {
            Log::channel('bharat_connect')->info('========== EASEBUZZ API CALL ==========');
            Log::channel('bharat_connect')->info('FUNCTION: AddAddress');
            Log::channel('bharat_connect')->info('TIMESTAMP: ' . now()->toDateTimeString());
            Log::channel('bharat_connect')->info('INPUT PAYLOAD: ' . json_encode($payload, JSON_PRETTY_PRINT));

            $baseUrl = rtrim(config('services.easebuzz.base_url'), '/');
            $key = config('services.easebuzz.key');
            $salt = config('services.easebuzz.salt');
            $ai_id = config('services.easebuzz.ai_id');

            Log::channel('bharat_connect')->info('EASEBUZZ CONFIGURATION:');
            Log::channel('bharat_connect')->info('- base_url: ' . $baseUrl);
            Log::channel('bharat_connect')->info('- key: ' . ($key ? substr($key, 0, 5) . '...' : 'MISSING'));
            Log::channel('bharat_connect')->info('- ai_id: ' . ($ai_id ?? 'MISSING'));
            Log::channel('bharat_connect')->info('- salt_exists: ' . (!empty($salt) ? 'YES' : 'NO'));

            if (!$baseUrl || !$key || !$salt || !$ai_id) {
                $missing = [];
                if (!$baseUrl) $missing[] = 'base_url';
                if (!$key) $missing[] = 'key';
                if (!$salt) $missing[] = 'salt';
                if (!$ai_id) $missing[] = 'ai_id';
                $errorMsg = 'Easebuzz API configuration incomplete: missing ' . implode(', ', $missing);
                Log::channel('bharat_connect')->error('CONFIGURATION ERROR: ' . $errorMsg);
                return HttpStatus::serverError($errorMsg);
            }

            // Validate required structure
            if (empty($payload['requestor_business']) || !is_array($payload['requestor_business'])) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: requestor_business is required and must be an array');
                return HttpStatus::badRequest('requestor_business is required and must be an array');
            }

            if (empty($payload['counterparty_business']) || !is_array($payload['counterparty_business'])) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: counterparty_business is required and must be an array');
                return HttpStatus::badRequest('counterparty_business is required and must be an array');
            }

            if (empty($payload['address']) || !is_array($payload['address'])) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: address is required and must be an array');
                return HttpStatus::badRequest('address is required and must be an array');
            }

            // At least one identifier for requestor
            $reqBizId = $payload['requestor_business']['requestor_business_id'] ?? '';
            $reqB2bId = $payload['requestor_business']['requestor_b2b_id'] ?? '';
            $reqGstin = $payload['requestor_business']['requestor_gstin'] ?? '';
            if (empty($reqBizId) && empty($reqB2bId) && empty($reqGstin)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: At least one requestor identifier (business_id, b2b_id, or gstin) is required');
                return HttpStatus::badRequest('At least one requestor identifier (business_id, b2b_id, or gstin) is required');
            }

            // At least one identifier for counterparty
            $cntBizId = $payload['counterparty_business']['counterparty_business_id'] ?? '';
            $cntB2bId = $payload['counterparty_business']['counterparty_b2b_id'] ?? '';
            $cntGstin = $payload['counterparty_business']['counterparty_gstin'] ?? '';
            if (empty($cntBizId) && empty($cntB2bId) && empty($cntGstin)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: At least one counterparty identifier (business_id, b2b_id, or gstin) is required');
                return HttpStatus::badRequest('At least one counterparty identifier (business_id, b2b_id, or gstin) is required');
            }

            // Build hash string
            $hashString = implode('|', [
                $key,
                $reqBizId,
                $reqB2bId,
                $reqGstin,
                $cntBizId,
                $cntB2bId,
                $cntGstin,
                $salt
            ]);

            $authorization = hash('sha512', $hashString);

            Log::channel('bharat_connect')->info('HASH GENERATION:');
            Log::channel('bharat_connect')->info('- hash_input_structure: key|requestor_business_id|requestor_b2b_id|requestor_gstin|counterparty_business_id|counterparty_b2b_id|counterparty_gstin|salt');
            Log::channel('bharat_connect')->info('- requestor_business_id: ' . $reqBizId);
            Log::channel('bharat_connect')->info('- requestor_b2b_id: ' . $reqB2bId);
            Log::channel('bharat_connect')->info('- requestor_gstin: ' . $reqGstin);
            Log::channel('bharat_connect')->info('- counterparty_business_id: ' . $cntBizId);
            Log::channel('bharat_connect')->info('- counterparty_b2b_id: ' . $cntB2bId);
            Log::channel('bharat_connect')->info('- counterparty_gstin: ' . $cntGstin);
            Log::channel('bharat_connect')->info('- hash_output: ' . substr($authorization, 0, 20) . '...');

            $requestPayload = [
                'key' => $key,
                'ai_id' => $ai_id,
                'requestor_business' => $payload['requestor_business'],
                'counterparty_business' => $payload['counterparty_business'],
                'address' => $payload['address']
            ];

            $endpoint = $baseUrl . '/addresses/';

            Log::channel('bharat_connect')->info('API REQUEST:');
            Log::channel('bharat_connect')->info('- method: POST');
            Log::channel('bharat_connect')->info('- endpoint: ' . $endpoint);
            Log::channel('bharat_connect')->info('- headers: Content-Type: application/json, Authorization: [HIDDEN]');
            Log::channel('bharat_connect')->info('- payload: ' . json_encode($requestPayload, JSON_PRETTY_PRINT));

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
                'Authorization' => $authorization,
            ])->post($endpoint, $requestPayload);

            $responseBody = $response->body();
            $responseData = $response->json();
            $responseStatus = $response->status();

            Log::channel('bharat_connect')->info('API RAW RESPONSE:');
            Log::channel('bharat_connect')->info('- status_code: ' . $responseStatus);
            Log::channel('bharat_connect')->info('- headers: ' . json_encode($response->headers()));
            Log::channel('bharat_connect')->info('- body: ' . $responseBody);
            Log::channel('bharat_connect')->info('- json: ' . json_encode($responseData, JSON_PRETTY_PRINT));

            if ($response->failed()) {
                $errorMessage = 'Easebuzz HTTP error';
                $errorDetails = $responseData;

                if (isset($responseData['message'])) {
                    $errorMessage = $responseData['message'];
                } elseif (isset($responseData['error'])) {
                    $errorMessage = $responseData['error'];
                }

                Log::channel('bharat_connect')->error('API HTTP ERROR: ' . $errorMessage);

                return match ($responseStatus) {
                    400 => HttpStatus::badRequest($errorMessage, $errorDetails ?: []),
                    401 => HttpStatus::unauthorized($errorMessage),
                    403 => HttpStatus::forbidden($errorMessage),
                    404 => HttpStatus::notFound($errorMessage),
                    409 => HttpStatus::conflict($errorMessage, $errorDetails ?: []),
                    422 => HttpStatus::unprocessableEntity($errorMessage, $errorDetails['errors'] ?? []),
                    429 => HttpStatus::tooManyRequests($errorMessage),
                    default => HttpStatus::serverError($errorMessage . ' | Details: ' . json_encode($errorDetails))
                };
            }

            // Handle API-level errors (success = false)
            if (isset($responseData['success']) && $responseData['success'] === false) {
                $errorMessage = $responseData['message'] ?? 'Easebuzz API returned error';
                Log::channel('bharat_connect')->error('API BUSINESS ERROR: ' . $errorMessage);
                return HttpStatus::badRequest($errorMessage, $responseData);
            }

            Log::channel('bharat_connect')->info('API SUCCESS:');
            Log::channel('bharat_connect')->info('- response_data: ' . json_encode($responseData, JSON_PRETTY_PRINT));
            Log::channel('bharat_connect')->info('==============================================');

            // Address created successfully → 201 Created
            return HttpStatus::created(
                $responseData['message'] ?? 'Address added successfully',
                $responseData['data'] ?? $responseData
            );
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('========== EASEBUZZ API EXCEPTION ==========');
            Log::channel('bharat_connect')->error('EXCEPTION: ' . $e->getMessage());
            Log::channel('bharat_connect')->error('TRACE: ' . $e->getTraceAsString());
            Log::channel('bharat_connect')->error('============================================');

            return HttpStatus::serverError($e);
        }
    }

    public static function RetrieveAddress(array $payload)
    {
        try {
            Log::channel('bharat_connect')->info('========== EASEBUZZ API CALL ==========');
            Log::channel('bharat_connect')->info('FUNCTION: RetrieveAddress');
            Log::channel('bharat_connect')->info('TIMESTAMP: ' . now()->toDateTimeString());
            Log::channel('bharat_connect')->info('INPUT PAYLOAD: ' . json_encode($payload, JSON_PRETTY_PRINT));

            $baseUrl = rtrim(config('services.easebuzz.base_url'), '/');
            $key     = config('services.easebuzz.key');
            $salt    = config('services.easebuzz.salt');
            $ai_id   = config('services.easebuzz.ai_id');

            Log::channel('bharat_connect')->info('EASEBUZZ CONFIGURATION:');
            Log::channel('bharat_connect')->info('- base_url: ' . $baseUrl);
            Log::channel('bharat_connect')->info('- key: ' . ($key ? substr($key, 0, 5) . '...' : 'MISSING'));
            Log::channel('bharat_connect')->info('- ai_id: ' . ($ai_id ?? 'MISSING'));
            Log::channel('bharat_connect')->info('- salt_exists: ' . (!empty($salt) ? 'YES' : 'NO'));

            if (!$baseUrl || !$key || !$salt || !$ai_id) {
                $missing = [];
                if (!$baseUrl) $missing[] = 'base_url';
                if (!$key) $missing[] = 'key';
                if (!$salt) $missing[] = 'salt';
                if (!$ai_id) $missing[] = 'ai_id';
                $errorMsg = 'Easebuzz API configuration incomplete: missing ' . implode(', ', $missing);
                Log::channel('bharat_connect')->error('CONFIGURATION ERROR: ' . $errorMsg);
                return HttpStatus::serverError($errorMsg);
            }

            $requestorBusinessId  = $payload['requestor_business_id'] ?? '';
            $requestorB2bId       = $payload['requestor_b2b_id'] ?? '';
            $requestorGstin       = $payload['requestor_gstin'] ?? '';
            $counterpartyBusiness = $payload['counterparty_business_id'] ?? '';
            $counterpartyB2bId    = $payload['counterparty_b2b_id'] ?? '';
            $counterpartyGstin    = $payload['counterparty_gstin'] ?? '';

            // Validate: at least one identifier for requestor and counterparty
            if (empty($requestorBusinessId) && empty($requestorB2bId) && empty($requestorGstin)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: At least one requestor identifier (business_id, b2b_id, or gstin) is required');
                return HttpStatus::badRequest('At least one requestor identifier (business_id, b2b_id, or gstin) is required');
            }

            if (empty($counterpartyBusiness) && empty($counterpartyB2bId) && empty($counterpartyGstin)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: At least one counterparty identifier (business_id, b2b_id, or gstin) is required');
                return HttpStatus::badRequest('At least one counterparty identifier (business_id, b2b_id, or gstin) is required');
            }

            $hashString = implode('|', [
                $key,
                $requestorBusinessId,
                $requestorB2bId,
                $requestorGstin,
                $counterpartyBusiness,
                $counterpartyB2bId,
                $counterpartyGstin,
                $salt
            ]);

            $authorization = hash('sha512', $hashString);

            Log::channel('bharat_connect')->info('HASH GENERATION:');
            Log::channel('bharat_connect')->info('- hash_input_structure: key|requestor_business_id|requestor_b2b_id|requestor_gstin|counterparty_business_id|counterparty_b2b_id|counterparty_gstin|salt');
            Log::channel('bharat_connect')->info('- requestor_business_id: ' . $requestorBusinessId);
            Log::channel('bharat_connect')->info('- requestor_b2b_id: ' . $requestorB2bId);
            Log::channel('bharat_connect')->info('- requestor_gstin: ' . $requestorGstin);
            Log::channel('bharat_connect')->info('- counterparty_business_id: ' . $counterpartyBusiness);
            Log::channel('bharat_connect')->info('- counterparty_b2b_id: ' . $counterpartyB2bId);
            Log::channel('bharat_connect')->info('- counterparty_gstin: ' . $counterpartyGstin);
            Log::channel('bharat_connect')->info('- hash_output: ' . substr($authorization, 0, 20) . '...');

            $queryParams = [
                'key' => $key,
                'ai_id' => $ai_id,
                'requestor_business_id' => $requestorBusinessId,
                'requestor_b2b_id' => $requestorB2bId,
                'requestor_gstin' => $requestorGstin,
                'counterparty_business_id' => $counterpartyBusiness,
                'counterparty_b2b_id' => $counterpartyB2bId,
                'counterparty_gstin' => $counterpartyGstin,
            ];

            // Remove empty parameters to avoid sending unnecessary fields
            $queryParams = array_filter($queryParams, function ($value) {
                return $value !== '' && $value !== null;
            });

            $endpoint = $baseUrl . '/addresses/';

            Log::channel('bharat_connect')->info('API REQUEST:');
            Log::channel('bharat_connect')->info('- method: GET');
            Log::channel('bharat_connect')->info('- endpoint: ' . $endpoint);
            Log::channel('bharat_connect')->info('- headers: Authorization: [HIDDEN], Accept: application/json');
            Log::channel('bharat_connect')->info('- query_params: ' . json_encode($queryParams, JSON_PRETTY_PRINT));

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Authorization' => $authorization,
                'Accept' => 'application/json'
            ])->get($endpoint, $queryParams);

            $responseBody = $response->body();
            $responseData = $response->json();
            $responseStatus = $response->status();

            Log::channel('bharat_connect')->info('API RAW RESPONSE:');
            Log::channel('bharat_connect')->info('- status_code: ' . $responseStatus);
            Log::channel('bharat_connect')->info('- headers: ' . json_encode($response->headers()));
            Log::channel('bharat_connect')->info('- body: ' . $responseBody);
            Log::channel('bharat_connect')->info('- json: ' . json_encode($responseData, JSON_PRETTY_PRINT));

            if ($response->failed()) {
                $errorMessage = 'Easebuzz HTTP error';
                $errorDetails = $responseData;

                if (isset($responseData['message'])) {
                    $errorMessage = $responseData['message'];
                } elseif (isset($responseData['error'])) {
                    $errorMessage = $responseData['error'];
                }

                Log::channel('bharat_connect')->error('API HTTP ERROR: ' . $errorMessage);

                return match ($responseStatus) {
                    400 => HttpStatus::badRequest($errorMessage, $errorDetails ?: []),
                    401 => HttpStatus::unauthorized($errorMessage),
                    403 => HttpStatus::forbidden($errorMessage),
                    404 => HttpStatus::notFound($errorMessage),
                    422 => HttpStatus::unprocessableEntity($errorMessage, $errorDetails['errors'] ?? []),
                    429 => HttpStatus::tooManyRequests($errorMessage),
                    default => HttpStatus::serverError($errorMessage . ' | Details: ' . json_encode($errorDetails))
                };
            }

            // Handle API-level errors (success = false)
            if (isset($responseData['success']) && $responseData['success'] === false) {
                $errorMessage = $responseData['message'] ?? 'Easebuzz API returned error';
                Log::channel('bharat_connect')->error('API BUSINESS ERROR: ' . $errorMessage);
                return HttpStatus::badRequest($errorMessage, $responseData);
            }

            Log::channel('bharat_connect')->info('API SUCCESS:');
            Log::channel('bharat_connect')->info('- response_data: ' . json_encode($responseData, JSON_PRETTY_PRINT));
            Log::channel('bharat_connect')->info('==============================================');

            // Return retrieved addresses with 200 OK
            return HttpStatus::success(
                $responseData['message'] ?? 'Addresses retrieved successfully',
                $responseData['data'] ?? $responseData
            );
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('========== EASEBUZZ API EXCEPTION ==========');
            Log::channel('bharat_connect')->error('EXCEPTION: ' . $e->getMessage());
            Log::channel('bharat_connect')->error('TRACE: ' . $e->getTraceAsString());
            Log::channel('bharat_connect')->error('============================================');

            return HttpStatus::serverError($e);
        }
    }

    public static function createInvoice(array $payload)
    {
        try {
            Log::channel('bharat_connect')->info('========== EASEBUZZ API CALL ==========');
            Log::channel('bharat_connect')->info('FUNCTION: createInvoice');
            Log::channel('bharat_connect')->info('TIMESTAMP: ' . now()->toDateTimeString());
            Log::channel('bharat_connect')->info('INPUT PAYLOAD: ' . json_encode($payload, JSON_PRETTY_PRINT));

            $baseUrl = rtrim(config('services.easebuzz.base_url'), '/');
            $key = trim(config('services.easebuzz.key'));
            $salt = trim(config('services.easebuzz.salt'));
            $aiId = trim(config('services.easebuzz.ai_id'));

            Log::channel('bharat_connect')->info('EASEBUZZ CONFIGURATION:');
            Log::channel('bharat_connect')->info('- base_url: ' . $baseUrl);
            Log::channel('bharat_connect')->info('- key: ' . ($key ? substr($key, 0, 5) . '...' : 'MISSING'));
            Log::channel('bharat_connect')->info('- ai_id: ' . ($aiId ?? 'MISSING'));
            Log::channel('bharat_connect')->info('- salt_exists: ' . (!empty($salt) ? 'YES' : 'NO'));

            if (!$baseUrl || !$key || !$salt || !$aiId) {
                $missing = [];
                if (!$baseUrl) $missing[] = 'base_url';
                if (!$key) $missing[] = 'key';
                if (!$salt) $missing[] = 'salt';
                if (!$aiId) $missing[] = 'ai_id';
                $errorMsg = 'Easebuzz API configuration incomplete: missing ' . implode(', ', $missing);
                Log::channel('bharat_connect')->error('CONFIGURATION ERROR: ' . $errorMsg);
                return HttpStatus::serverError($errorMsg);
            }

            // Validate required fields
            $invoiceNumber = trim($payload['invoice_number'] ?? '');
            if (empty($invoiceNumber)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: invoice_number is required');
                return HttpStatus::badRequest('invoice_number is required');
            }

            $buyerId = trim($payload['buyer_id'] ?? '');
            if (empty($buyerId)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: buyer_id is required');
                return HttpStatus::badRequest('buyer_id is required');
            }

            $supplierId = trim($payload['supplier_id'] ?? '');
            if (empty($supplierId)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: supplier_id is required');
                return HttpStatus::badRequest('supplier_id is required');
            }

            if (empty($payload['items']) || !is_array($payload['items'])) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: items array is required');
                return HttpStatus::badRequest('items array is required');
            }

            if (empty($payload['issue_date'])) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: issue_date is required');
                return HttpStatus::badRequest('issue_date is required');
            }

            if (empty($payload['place_of_supply'])) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: place_of_supply is required');
                return HttpStatus::badRequest('place_of_supply is required');
            }

            // Generate hash
            $hashString = "{$key}|{$invoiceNumber}|{$buyerId}|{$salt}";
            $authorization = hash('sha512', $hashString);

            Log::channel('bharat_connect')->info('HASH GENERATION:');
            Log::channel('bharat_connect')->info('- hash_input_structure: key|invoice_number|buyer_id|salt');
            Log::channel('bharat_connect')->info('- invoice_number: ' . $invoiceNumber);
            Log::channel('bharat_connect')->info('- buyer_id: ' . $buyerId);
            Log::channel('bharat_connect')->info('- hash_output: ' . substr($authorization, 0, 20) . '...');

            $uniqueRequestId = $key . uniqid() . rand(100, 999);

            // Build items
            $items = [];
            foreach ($payload['items'] as $item) {
                if (empty($item['item_id']) || !isset($item['quantity']) || !isset($item['amount_per_unit']) || !isset($item['line_total'])) {
                    Log::channel('bharat_connect')->error('VALIDATION ERROR: Each item must have item_id, quantity, amount_per_unit, and line_total');
                    return HttpStatus::badRequest('Each item must have item_id, quantity, amount_per_unit, and line_total');
                }

                $itemData = [
                    'item_id' => trim($item['item_id']),
                    'item_name' => $item['item_name'] ?? '',
                    'quantity' => (float) $item['quantity'],
                    'amount_per_unit' => number_format((float) $item['amount_per_unit'], 2, '.', ''),
                    'tax_percentage' => (string) ($item['tax_percentage'] ?? 0),
                    'line_total' => number_format((float) $item['line_total'], 2, '.', ''),
                ];

                if (!empty($item['item_type'])) $itemData['item_type'] = $item['item_type'];
                if (!empty($item['tax_type'])) $itemData['tax_type'] = $item['tax_type'];
                if (!empty($item['hsn_sac_code_type'])) $itemData['hsn_sac_code_type'] = $item['hsn_sac_code_type'];
                if (!empty($item['hsn_sac_code_value'])) $itemData['hsn_sac_code_value'] = $item['hsn_sac_code_value'];
                if (!empty($item['custom_fields'])) $itemData['custom_fields'] = $item['custom_fields'];

                if (isset($item['discount_value']) && $item['discount_value'] !== '' && $item['discount_value'] !== null) {
                    $itemData['discount_value'] = number_format((float) $item['discount_value'], 2, '.', '');
                    if (!empty($item['discount_type'])) $itemData['discount_type'] = $item['discount_type'];
                }

                $items[] = $itemData;
            }

            $body = [
                'key' => $key,
                'unique_request_id' => $uniqueRequestId,
                'ai_id' => $aiId,
                'invoice_number' => $invoiceNumber,
                'status' => $payload['status'] ?? 'issued',
                'supplier_id' => $supplierId,
                'supplier_b2b_id' => $payload['supplier_b2b_id'] ?? '',
                'buyer_id' => $buyerId,
                'buyer_b2b_id' => $payload['buyer_b2b_id'] ?? '',
                'buyer_gstin' => $payload['buyer_gstin'] ?? '',
                'gst_treatment' => $payload['gst_treatment'] ?? 'B2B',
                'issue_date' => $payload['issue_date'],
                'due_date' => $payload['due_date'] ?? '',
                'place_of_supply' => $payload['place_of_supply'],
                'settlement_account_number' => $payload['settlement_account_number'] ?? '',
                'create_new_virtual_account' => $payload['create_new_virtual_account'] ?? '',
                'virtual_account_number' => $payload['virtual_account_number'] ?? '',
                'items' => $items,
                'internal_remarks' => $payload['internal_remarks'] ?? '',
                'external_remarks' => $payload['external_remarks'] ?? '',
                'terms_and_conditions' => $payload['terms_and_conditions'] ?? '',
                'custom_fields' => $payload['custom_fields'] ?? (object) [],
            ];

            // Address handling
            if (isset($payload['billing_address_id'])) {
                $body['billing_address_id'] = trim($payload['billing_address_id']);
            } elseif (isset($payload['billing_address']) && is_array($payload['billing_address'])) {
                $body['billing_address'] = $payload['billing_address'];
            }

            if (isset($payload['shipping_address_id'])) {
                $body['shipping_address_id'] = trim($payload['shipping_address_id']);
            } elseif (isset($payload['shipping_address']) && is_array($payload['shipping_address'])) {
                $body['shipping_address'] = $payload['shipping_address'];
            }

            // Remove null values
            $body = array_map(fn($v) => $v === null ? '' : $v, $body);

            $endpoint = $baseUrl . '/invoices/';

            Log::channel('bharat_connect')->info('API REQUEST:');
            Log::channel('bharat_connect')->info('- method: POST');
            Log::channel('bharat_connect')->info('- endpoint: ' . $endpoint);
            Log::channel('bharat_connect')->info('- headers: Authorization: [HIDDEN], Content-Type: application/json');
            Log::channel('bharat_connect')->info('- payload: ' . json_encode($body, JSON_PRETTY_PRINT));

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Authorization' => $authorization,
                'Content-Type' => 'application/json',
            ])->post($endpoint, $body);

            $responseBody = $response->body();
            $responseData = $response->json();
            $responseStatus = $response->status();

            Log::channel('bharat_connect')->info('API RAW RESPONSE:');
            Log::channel('bharat_connect')->info('- status_code: ' . $responseStatus);
            Log::channel('bharat_connect')->info('- headers: ' . json_encode($response->headers()));
            Log::channel('bharat_connect')->info('- body: ' . $responseBody);
            Log::channel('bharat_connect')->info('- json: ' . json_encode($responseData, JSON_PRETTY_PRINT));

            if ($response->failed()) {
                $errorMessage = 'Easebuzz HTTP error';
                $errorDetails = $responseData;

                if (isset($responseData['message'])) {
                    $errorMessage = $responseData['message'];
                } elseif (isset($responseData['error'])) {
                    $errorMessage = $responseData['error'];
                }

                Log::channel('bharat_connect')->error('API HTTP ERROR: ' . $errorMessage);

                return match ($responseStatus) {
                    400 => HttpStatus::badRequest($errorMessage, $errorDetails ?: []),
                    401 => HttpStatus::unauthorized($errorMessage),
                    403 => HttpStatus::forbidden($errorMessage),
                    404 => HttpStatus::notFound($errorMessage),
                    409 => HttpStatus::conflict($errorMessage, $errorDetails ?: []),
                    422 => HttpStatus::unprocessableEntity($errorMessage, $errorDetails['errors'] ?? []),
                    429 => HttpStatus::tooManyRequests($errorMessage),
                    default => HttpStatus::serverError($errorMessage . ' | Details: ' . json_encode($errorDetails))
                };
            }

            if (isset($responseData['success']) && $responseData['success'] === false) {
                $errorMessage = $responseData['message'] ?? 'Easebuzz API returned error';
                Log::channel('bharat_connect')->error('API BUSINESS ERROR: ' . $errorMessage);
                return HttpStatus::badRequest($errorMessage, $responseData);
            }

            Log::channel('bharat_connect')->info('API SUCCESS:');
            Log::channel('bharat_connect')->info('- response_data: ' . json_encode($responseData, JSON_PRETTY_PRINT));
            Log::channel('bharat_connect')->info('==============================================');

            $invoiceId = $responseData['data']['invoice']['invoice_id'] ?? $responseData['data']['invoice_id'] ?? null;
            $successData = $responseData['data'] ?? $responseData;
            if ($invoiceId) {
                $successData['invoice_id'] = $invoiceId;
            }

            return HttpStatus::created(
                $responseData['message'] ?? 'Invoice created successfully',
                $successData
            );
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('========== EASEBUZZ API EXCEPTION ==========');
            Log::channel('bharat_connect')->error('EXCEPTION: ' . $e->getMessage());
            Log::channel('bharat_connect')->error('TRACE: ' . $e->getTraceAsString());
            Log::channel('bharat_connect')->error('============================================');

            return HttpStatus::serverError($e);
        }
    }

    public static function createItem(array $payload)
    {
        try {
            Log::channel('bharat_connect')->info('========== EASEBUZZ API CALL ==========');
            Log::channel('bharat_connect')->info('FUNCTION: createItem');
            Log::channel('bharat_connect')->info('TIMESTAMP: ' . now()->toDateTimeString());
            Log::channel('bharat_connect')->info('INPUT PAYLOAD: ' . json_encode($payload, JSON_PRETTY_PRINT));

            $baseUrl = rtrim(config('services.easebuzz.base_url'), '/');
            $key = trim(config('services.easebuzz.key'));
            $salt = trim(config('services.easebuzz.salt'));
            $aiId = trim(config('services.easebuzz.ai_id'));

            Log::channel('bharat_connect')->info('EASEBUZZ CONFIGURATION:');
            Log::channel('bharat_connect')->info('- base_url: ' . $baseUrl);
            Log::channel('bharat_connect')->info('- key: ' . ($key ? substr($key, 0, 5) . '...' : 'MISSING'));
            Log::channel('bharat_connect')->info('- ai_id: ' . ($aiId ?? 'MISSING'));
            Log::channel('bharat_connect')->info('- salt_exists: ' . (!empty($salt) ? 'YES' : 'NO'));

            if (!$baseUrl || !$key || !$salt || !$aiId) {
                $missing = [];
                if (!$baseUrl) $missing[] = 'base_url';
                if (!$key) $missing[] = 'key';
                if (!$salt) $missing[] = 'salt';
                if (!$aiId) $missing[] = 'ai_id';
                $errorMsg = 'Easebuzz API configuration incomplete: missing ' . implode(', ', $missing);
                Log::channel('bharat_connect')->error('CONFIGURATION ERROR: ' . $errorMsg);
                return HttpStatus::serverError($errorMsg);
            }

            // Validate required fields
            $businessId = trim($payload['business_id'] ?? '');
            if (empty($businessId)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: business_id is required');
                return HttpStatus::badRequest('business_id is required');
            }

            $businessB2bId = trim($payload['business_b2b_id'] ?? '');
            if (empty($businessB2bId)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: business_b2b_id is required');
                return HttpStatus::badRequest('business_b2b_id is required');
            }

            $itemName = trim($payload['item_name'] ?? '');
            if (empty($itemName)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: item_name is required');
                return HttpStatus::badRequest('item_name is required');
            }

            $unitName = trim($payload['unit_name'] ?? '');
            if (empty($unitName)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: unit_name is required');
                return HttpStatus::badRequest('unit_name is required');
            }

            $uniqueQuantityCode = trim($payload['unique_quantity_code'] ?? '');
            if (empty($uniqueQuantityCode)) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: unique_quantity_code is required');
                return HttpStatus::badRequest('unique_quantity_code is required');
            }

            $amountPerUnit = isset($payload['amount_per_unit']) ? (string) $payload['amount_per_unit'] : '';
            if ($amountPerUnit === '' || !is_numeric($payload['amount_per_unit'])) {
                Log::channel('bharat_connect')->error('VALIDATION ERROR: amount_per_unit is required and must be numeric');
                return HttpStatus::badRequest('amount_per_unit is required and must be numeric');
            }

            // Fix HSN code - ensure it's 4-8 characters
            $hsnCode = trim($payload['hsn_code'] ?? '');
            if (!empty($hsnCode) && strlen($hsnCode) < 4) {
                $originalHsn = $hsnCode;
                $hsnCode = str_pad($hsnCode, 4, '0', STR_PAD_LEFT);
                Log::channel('bharat_connect')->info('HSN code padded', [
                    'original' => $originalHsn,
                    'padded' => $hsnCode
                ]);
            }

            // Correct hash pattern as per documentation: key|business_id|amount_per_unit|salt
            $hashString = "{$key}|{$businessId}|{$amountPerUnit}|{$salt}";
            $authorization = hash('sha512', $hashString);

            Log::channel('bharat_connect')->info('HASH GENERATION:');
            Log::channel('bharat_connect')->info('- hash_input_structure: key|business_id|amount_per_unit|salt');
            Log::channel('bharat_connect')->info('- business_id: ' . $businessId);
            Log::channel('bharat_connect')->info('- amount_per_unit: ' . $amountPerUnit);
            Log::channel('bharat_connect')->info('- hash_output: ' . substr($authorization, 0, 20) . '...');

            $body = [
                'key' => $key,
                'ai_id' => $aiId,
                'business_id' => $businessId,
                'business_b2b_id' => $businessB2bId,
                'item_details' => [
                    'item_type' => 'Goods',
                    'item_name' => $itemName,
                    'unit_name' => $unitName,
                    'unique_quantity_code' => $uniqueQuantityCode,
                    'amount_per_unit' => $amountPerUnit,
                    'tax_type' => 'taxable',
                    'tax_percentage' => (string) ($payload['tax_percentage'] ?? 0),
                    'hsn_sac_code_type' => 'HSN',
                    'hsn_sac_code_value' => $hsnCode,
                    'custom_fields' => $payload['custom_fields'] ?? new \stdClass(),
                ],
            ];

            $endpoint = $baseUrl . '/items/';

            Log::channel('bharat_connect')->info('API REQUEST:');
            Log::channel('bharat_connect')->info('- method: POST');
            Log::channel('bharat_connect')->info('- endpoint: ' . $endpoint);
            Log::channel('bharat_connect')->info('- headers: Authorization: [HIDDEN], Content-Type: application/json');
            Log::channel('bharat_connect')->info('- payload: ' . json_encode($body, JSON_PRETTY_PRINT));

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Authorization' => $authorization,
                'Content-Type' => 'application/json',
            ])->post($endpoint, $body);

            $responseBody = $response->body();
            $responseData = $response->json();
            $responseStatus = $response->status();

            Log::channel('bharat_connect')->info('API RAW RESPONSE:');
            Log::channel('bharat_connect')->info('- status_code: ' . $responseStatus);
            Log::channel('bharat_connect')->info('- headers: ' . json_encode($response->headers()));
            Log::channel('bharat_connect')->info('- body: ' . $responseBody);
            Log::channel('bharat_connect')->info('- json: ' . json_encode($responseData, JSON_PRETTY_PRINT));

            if ($response->failed()) {
                $errorMessage = 'Easebuzz HTTP error';
                $errorDetails = $responseData;

                if (isset($responseData['message'])) {
                    $errorMessage = $responseData['message'];
                } elseif (isset($responseData['error'])) {
                    $errorMessage = $responseData['error'];
                }

                Log::channel('bharat_connect')->error('API HTTP ERROR: ' . $errorMessage);

                return match ($responseStatus) {
                    400 => HttpStatus::badRequest($errorMessage, $errorDetails ?: []),
                    401 => HttpStatus::unauthorized($errorMessage),
                    403 => HttpStatus::forbidden($errorMessage),
                    404 => HttpStatus::notFound($errorMessage),
                    409 => HttpStatus::conflict($errorMessage, $errorDetails ?: []),
                    422 => HttpStatus::unprocessableEntity($errorMessage, $errorDetails['errors'] ?? []),
                    429 => HttpStatus::tooManyRequests($errorMessage),
                    default => HttpStatus::serverError($errorMessage . ' | Details: ' . json_encode($errorDetails))
                };
            }

            // Handle API-level errors (success = false)
            if (isset($responseData['success']) && $responseData['success'] === false) {
                $errorMessage = $responseData['message'] ?? 'Easebuzz API returned error';
                Log::channel('bharat_connect')->error('API BUSINESS ERROR: ' . $errorMessage);
                return HttpStatus::badRequest($errorMessage, $responseData);
            }

            Log::channel('bharat_connect')->info('API SUCCESS:');
            Log::channel('bharat_connect')->info('- response_data: ' . json_encode($responseData, JSON_PRETTY_PRINT));
            Log::channel('bharat_connect')->info('==============================================');

            // Item created successfully → 201 Created
            return HttpStatus::created(
                $responseData['message'] ?? 'Item created successfully',
                $responseData['data'] ?? $responseData
            );
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('========== EASEBUZZ API EXCEPTION ==========');
            Log::channel('bharat_connect')->error('EXCEPTION: ' . $e->getMessage());
            Log::channel('bharat_connect')->error('TRACE: ' . $e->getTraceAsString());
            Log::channel('bharat_connect')->error('============================================');

            return HttpStatus::serverError($e);
        }
    }

    public static function updateInvoice(string $invoiceId, array $payload)
    {
        try {
            // Log::channel('bharat_connect')->info('========== EASEBUZZ API CALL ==========');
            // Log::channel('bharat_connect')->info('FUNCTION: updateInvoice');
            // Log::channel('bharat_connect')->info('INVOICE_ID: ' . $invoiceId);
            // Log::channel('bharat_connect')->info('PAYLOAD: ' . json_encode($payload, JSON_PRETTY_PRINT));

            $baseUrl = rtrim(config('services.easebuzz.base_url'), '/');
            $key = trim(config('services.easebuzz.key'));
            $salt = trim(config('services.easebuzz.salt'));
            $aiId = trim(config('services.easebuzz.ai_id'));

            if (!$baseUrl || !$key || !$salt || !$aiId) {
                $missing = [];
                if (!$baseUrl) $missing[] = 'base_url';
                if (!$key) $missing[] = 'key';
                if (!$salt) $missing[] = 'salt';
                if (!$aiId) $missing[] = 'ai_id';
                $errorMsg = 'Easebuzz API configuration incomplete: missing ' . implode(', ', $missing);
                // Log::channel('bharat_connect')->error($errorMsg);
                return HttpStatus::serverError($errorMsg);
            }

            if (empty($invoiceId)) {
                return HttpStatus::badRequest('invoice_id is required');
            }
            if (empty($payload['items']) || !is_array($payload['items'])) {
                return HttpStatus::badRequest('items array is required');
            }

            // Hash: key|invoice_id|salt
            $hashString = "{$key}|{$invoiceId}|{$salt}";
            $authorization = hash('sha512', $hashString);
            $uniqueRequestId = $key . uniqid() . rand(100, 999);

            // Build base body
            $body = [
                'key' => $key,
                'order_id' => $invoiceId,
                'unique_request_id' => $uniqueRequestId,
                'ai_id' => $aiId,
                'gst_treatment' => $payload['gst_treatment'] ?? 'B2B',
                'place_of_supply' => $payload['place_of_supply'] ?? '',
                'items' => [],
                'internal_remarks' => $payload['internal_remarks'] ?? '',
                'external_remarks' => $payload['external_remarks'] ?? '',
                'terms_and_conditions' => $payload['terms_and_conditions'] ?? '',
                'custom_fields' => $payload['custom_fields'] ?? (object) [],
                'push_to_nbbl' => $payload['push_to_nbbl'] ?? false,
            ];

            // Status transition
            $currentStatus = $payload['current_status'] ?? 'draft';
            if ($currentStatus === 'draft') {
                $body['status_transition'] = [
                    'current_status' => 'draft',
                    'new_status' => 'issued',
                ];
            } else {
                $body['status_transition'] = [
                    'current_status' => 'issued',
                    'new_status' => 'issued',
                ];
            }

            // Addresses
            if (isset($payload['billing_address']) && is_array($payload['billing_address'])) {
                $body['billing_address'] = $payload['billing_address'];
            } elseif (isset($payload['billing_address_id'])) {
                $body['billing_address_id'] = trim($payload['billing_address_id']);
            }

            if (isset($payload['shipping_address']) && is_array($payload['shipping_address'])) {
                $body['shipping_address'] = $payload['shipping_address'];
            } elseif (isset($payload['shipping_address_id'])) {
                $body['shipping_address_id'] = trim($payload['shipping_address_id']);
            }

            // Optional date fields
            foreach (['issue_date', 'due_date', 'settlement_account_number', 'virtual_account_number'] as $field) {
                if (!empty($payload[$field])) {
                    $body[$field] = $payload[$field];
                }
            }
            if (isset($payload['create_new_virtual_account'])) {
                $body['create_new_virtual_account'] = $payload['create_new_virtual_account'];
            }
            if (!empty($payload['additional_charges'])) {
                $body['additional_charges'] = $payload['additional_charges'];
            }

            // Build items
            foreach ($payload['items'] as $item) {
                if (empty($item['item_id']) || !isset($item['quantity']) || !isset($item['amount_per_unit']) || !isset($item['line_total'])) {
                    return HttpStatus::badRequest('Each item must have item_id, quantity, amount_per_unit, and line_total');
                }

                $invoiceItem = [
                    'item_id' => trim($item['item_id']),
                    'item_name' => $item['item_name'] ?? '',
                    'item_type' => $item['item_type'] ?? 'Goods',
                    'tax_type' => $item['tax_type'] ?? 'taxable',
                    'quantity' => (float) $item['quantity'],
                    'amount_per_unit' => (string) $item['amount_per_unit'],
                    'tax_percentage' => (string) ($item['tax_percentage'] ?? 0),
                    'line_total' => (string) $item['line_total'],
                ];

                if (!empty($item['discount_value'])) {
                    $invoiceItem['discount_value'] = (string) $item['discount_value'];
                    if (!empty($item['discount_type'])) {
                        $invoiceItem['discount_type'] = $item['discount_type'];
                    }
                }
                if (!empty($item['hsn_sac_code_type'])) {
                    $invoiceItem['hsn_sac_code_type'] = $item['hsn_sac_code_type'];
                }
                if (!empty($item['hsn_sac_code_value'])) {
                    $invoiceItem['hsn_sac_code_value'] = $item['hsn_sac_code_value'];
                }
                if (!empty($item['custom_fields'])) {
                    $invoiceItem['custom_fields'] = $item['custom_fields'];
                }

                $body['items'][] = $invoiceItem;
            }

            // Remove null/empty strings
            $body = array_map(fn($v) => $v === '' ? null : $v, $body);
            $body = array_filter($body, fn($v) => $v !== null);

            $endpoint = $baseUrl . '/invoices/' . $invoiceId . '/';

            // Log::channel('bharat_connect')->info('UPDATE REQUEST ENDPOINT: ' . $endpoint);
            // Log::channel('bharat_connect')->info('REQUEST BODY: ' . json_encode($body, JSON_PRETTY_PRINT));

            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Authorization' => $authorization,
                'Content-Type' => 'application/json',
            ])->put($endpoint, $body);

            $responseData = $response->json();
            $statusCode = $response->status();

            // Log::channel('bharat_connect')->info('UPDATE RESPONSE STATUS: ' . $statusCode);
            // Log::channel('bharat_connect')->info('UPDATE RESPONSE BODY: ' . $response->body());

            if ($response->failed()) {
                $errorMessage = $responseData['message'] ?? $responseData['error'] ?? 'Easebuzz HTTP error';
                return match ($statusCode) {
                    400 => HttpStatus::badRequest($errorMessage, $responseData),
                    401 => HttpStatus::unauthorized($errorMessage),
                    403 => HttpStatus::forbidden($errorMessage),
                    404 => HttpStatus::notFound($errorMessage),
                    409 => HttpStatus::conflict($errorMessage, $responseData),
                    422 => HttpStatus::unprocessableEntity($errorMessage, $responseData['errors'] ?? []),
                    default => HttpStatus::serverError($errorMessage)
                };
            }

            if (isset($responseData['success']) && $responseData['success'] === false) {
                $errorMessage = $responseData['message'] ?? 'Easebuzz API returned error';
                return HttpStatus::badRequest($errorMessage, $responseData);
            }

            return HttpStatus::success(
                $responseData['message'] ?? 'Invoice updated successfully',
                $responseData['data'] ?? $responseData
            );
        } catch (\Throwable $e) {
            // Log::channel('bharat_connect')->error('updateInvoice exception: ' . $e->getMessage());
            return HttpStatus::serverError($e->getMessage());
        }
    }


    public static function Purchaseconfirm(array $payload): array
    {
        try {
            Log::channel('bharat_connect')->info('========== EASEBUZZ API CALL ==========');
            Log::channel('bharat_connect')->info('FUNCTION: Purchaseconfirm');
            Log::channel('bharat_connect')->info('TIMESTAMP: ' . now()->toDateTimeString());
            Log::channel('bharat_connect')->info('INPUT PAYLOAD: ' . json_encode($payload, JSON_PRETTY_PRINT));

            // Load configuration
            $baseUrl = rtrim(config('services.easebuzz.base_url'), '/');
            $key     = trim(config('services.easebuzz.key'));
            $salt    = trim(config('services.easebuzz.salt'));
            $aiId    = trim(config('services.easebuzz.ai_id'));

            Log::channel('bharat_connect')->info('EASEBUZZ CONFIGURATION:');
            Log::channel('bharat_connect')->info('- base_url: ' . $baseUrl);
            Log::channel('bharat_connect')->info('- key: ' . ($key ? substr($key, 0, 5) . '...' : 'MISSING'));
            Log::channel('bharat_connect')->info('- ai_id: ' . ($aiId ?: 'NOT SET'));
            Log::channel('bharat_connect')->info('- salt_exists: ' . (!empty($salt) ? 'YES' : 'NO'));

            // Validate required fields
            $required = ['supplier_id', 'buyer_id', 'invoice_number', 'current_status', 'new_status', 'invoice_amount'];
            foreach ($required as $field) {
                if (empty($payload[$field])) {
                    throw new \InvalidArgumentException("Missing required field: {$field}");
                }
            }

            $supplierId    = $payload['supplier_id'];
            $buyerId       = $payload['buyer_id'];
            $invoiceNumber = $payload['invoice_number'];
            $currentStatus = $payload['current_status'];
            $newStatus     = $payload['new_status'];
            $invoiceAmount = (string) $payload['invoice_amount'];
            $pushToNbbl    = $payload['push_to_nbbl'] ?? false;

            // Returned status validation
            if ($newStatus === 'Returned') {
                if (empty($payload['remarks_description'])) {
                    throw new \InvalidArgumentException('remarks_description is required when new_status is Returned');
                }
                if (!isset($payload['expected_invoice_amount']) || $payload['expected_invoice_amount'] === '') {
                    throw new \InvalidArgumentException('expected_invoice_amount is required when new_status is Returned');
                }
            }

            // Hash generation
            $hashString = implode('|', [$key, $supplierId, $buyerId, $invoiceNumber, $newStatus, $salt]);
            $authorizationHash = hash('sha512', $hashString);
            Log::channel('bharat_connect')->info('HASH GENERATION:');
            Log::channel('bharat_connect')->info('- hash_string: ' . $hashString);
            Log::channel('bharat_connect')->info('- hash_output: ' . $authorizationHash);

            // Unique request ID
            $uniqueRequestId = $payload['unique_request_id'] ?? null;
            if (!$uniqueRequestId) {
                $random = Str::random(16);
                $uniqueRequestId = $key . '_' . $random;
                if (strlen($uniqueRequestId) > 32) {
                    $uniqueRequestId = substr($uniqueRequestId, 0, 32);
                }
            }
            Log::channel('bharat_connect')->info('unique_request_id: ' . $uniqueRequestId);

            // Build request body
            $requestBody = [
                'key'               => $key,
                'ai_id'             => $aiId,
                'unique_request_id' => $uniqueRequestId,
                'supplier_id'       => $supplierId,
                'buyer_id'          => $buyerId,
                'invoice_number'    => $invoiceNumber,
                'invoice_amount'    => $invoiceAmount,
                'status_transition' => [
                    'current_status' => $currentStatus,
                    'new_status'     => $newStatus,
                ],
                'push_to_nbbl'      => $pushToNbbl,
            ];

            // Map easebuzz_invoice_id to invoice_id
            if (!empty($payload['easebuzz_invoice_id'])) {
                $requestBody['invoice_id'] = $payload['easebuzz_invoice_id'];
            }
            if (!empty($payload['buyer_gstin'])) {
                $requestBody['buyer_gstin'] = $payload['buyer_gstin'];
            }
            if ($newStatus === 'Returned') {
                $requestBody['buyer_remarks'] = [
                    'remarks_description'     => $payload['remarks_description'],
                    'expected_invoice_amount' => (string) $payload['expected_invoice_amount'],
                ];
            }

            // Clean up empty values
            $requestBody = array_filter($requestBody, function ($value) {
                return $value !== null && $value !== '';
            });

            Log::channel('bharat_connect')->info('REQUEST PAYLOAD: ' . json_encode($requestBody, JSON_PRETTY_PRINT));

            // API call (ensure no double slash)
            $url = rtrim($baseUrl, '/') . '/invoices/confirm/';
            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Content-Type'  => 'application/json',
                'Authorization' => $authorizationHash,
            ])->post($url, $requestBody);

            $statusCode = $response->status();
            $responseData = $response->json();

            Log::channel('bharat_connect')->info('API RESPONSE:');
            Log::channel('bharat_connect')->info('- status_code: ' . $statusCode);
            Log::channel('bharat_connect')->info('- body: ' . json_encode($responseData, JSON_PRETTY_PRINT));

            if ($response->failed()) {
                $errorMsg = $responseData['message'] ?? "HTTP {$statusCode} error";
                Log::channel('bharat_connect')->error('EASEBUZZ HTTP ERROR: ' . $errorMsg);
                return ['success' => false, 'message' => $errorMsg, 'data' => $responseData];
            }

            if (isset($responseData['success']) && $responseData['success'] === false) {
                $errorMsg = $responseData['message'] ?? 'Unknown API error';
                Log::channel('bharat_connect')->error('EASEBUZZ API ERROR: ' . $errorMsg);
                return ['success' => false, 'message' => $errorMsg, 'data' => $responseData];
            }

            $successMsg = $responseData['data']['message'] ?? 'Invoice confirmed successfully.';
            Log::channel('bharat_connect')->info('SUCCESS: ' . $successMsg);
            return ['success' => true, 'message' => $successMsg, 'data' => $responseData['data'] ?? null];
        } catch (\InvalidArgumentException $e) {
            Log::channel('bharat_connect')->error('VALIDATION ERROR: ' . $e->getMessage());
            return ['success' => false, 'message' => $e->getMessage(), 'data' => null];
        } catch (\Throwable $e) {
            Log::channel('bharat_connect')->error('EXCEPTION: ' . $e->getMessage());
            Log::channel('bharat_connect')->error('TRACE: ' . $e->getTraceAsString());
            return ['success' => false, 'message' => 'Internal error: ' . $e->getMessage(), 'data' => null];
        }
    }
}
