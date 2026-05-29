<?php

namespace App\Http\Controllers\Api\CommonDashboard;

use App\Helpers\ThirdParty\EasebuzzApi;
use App\Http\Controllers\Controller;
use App\Models\{
    Customer,
    GstDetails,
    BusinessProfile,
    Program,
    BusinessDetailsBharatConnect
};
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Helpers\Gst\GstHelper;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\{Cache, Log};
use Exception;

class UserCustomerController extends Controller
{

    public function getInvoicePreference(Request $request, $businessId)
    {
        try {
            $user = $request->user();

            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }

            if (!$businessId) {
                return HttpStatus::badRequest('Business ID is required');
            }

            // Validate business ownership
            $business = BusinessProfile::with(['invoicePreferences', 'latestInvoice'])
                ->where('business_id', $businessId)
                ->where('user_id', $user->user_id)
                ->first();

            if (!$business) {
                return HttpStatus::forbidden('Unauthorized or business not found');
            }

            $preferencesData = optional($business->invoicePreferences)
                ->map(fn($preference) => $preference->toFullArray())
                ->values();

            $latestInvoiceNumber = optional($business->latestInvoice)->invoice_number;

            return HttpStatus::success(
                'Invoice preferences fetched successfully',
                [
                    'invoice_preferences' => $preferencesData,
                    'latest_invoice_number' => $latestInvoiceNumber,
                ]
            );
        } catch (\Throwable $e) {

            Log::error('Get Invoice Preference Error', [
                'user_id' => $request->user()?->user_id,
                'business_id' => $businessId,
                'error' => $e->getMessage()
            ]);

            return HttpStatus::serverError('Something went wrong');
        }
    }

    public function getPrograms(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }

            $programs = Program::orderBy('created_at', 'desc')->get(['program_id', 'program_code', 'program_name']);

            return HttpStatus::success('Programs fetched', $programs->toArray());
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * Search Customer API
     */
    // public function searchCustomer(Request $request)
    // {
    //     $user = $request->user();
    //     if (!$user) {
    //         return HttpStatus::unauthorized('Unauthorized user.');
    //     }

    //     $gstin = strtoupper(trim($request->gstin));
    //     $b2bId = trim($request->b2b_id);

    //     if (!$gstin && !$b2bId) {
    //         return HttpStatus::badRequest('Please provide either GSTIN or B2B ID');
    //     }

    //     if ($gstin) {
    //         return $this->searchByGstin($user->user_id, $gstin);
    //     }

    //     return $this->searchByB2bId($user->user_id, $b2bId);
    // }

    // /**
    //  * Search by GSTIN
    //  */
    // private function searchByGstin(string $userId, string $gstin)
    // {
    //     // Own profile
    //     $profile = BusinessProfile::with('bharatConnect')
    //         ->where('user_id', $userId)
    //         ->where('gstin', $gstin)
    //         ->first();

    //     if ($profile && $profile->b2b_id) {
    //         return HttpStatus::success(
    //             'Customer found in existing profile',
    //             $this->formatCompleteResponse($profile, 'existing_profile')
    //         );
    //     }

    //     // Conflict only if verified = true
    //     $existing = BusinessProfile::where('gstin', $gstin)
    //         ->where('user_id', '!=', $userId)
    //         ->where('verified', true)
    //         ->first();

    //     if ($existing) {
    //         return HttpStatus::conflict(
    //             'This GSTIN is already linked to another verified user',
    //             [
    //                 'business_id' => $existing->business_id,
    //                 'business_name' => $existing->business_name,
    //             ]
    //         );
    //     }

    //     // Easebuzz
    //     $easebuzzResult = $this->easebuzzSearch($gstin, null);

    //     if (($easebuzzResult['success'] ?? false) === true) {
    //         $webhookData = $this->waitForWebhookData($gstin, null, 15);

    //         if ($webhookData) {
    //             $profile = $this->createBusinessProfileFromWebhook($userId, $webhookData, $gstin);

    //             return HttpStatus::success(
    //                 'Customer found via Easebuzz webhook',
    //                 $this->formatCompleteResponse($profile, 'easebuzz_webhook')
    //             );
    //         }

    //         return response()->json([
    //             'status' => true,
    //             'message' => 'Search initiated. Data will arrive via webhook.',
    //             'data' => ['status' => 'processing']
    //         ]);
    //     }

    //     return $this->digitapFallback($userId, $gstin);
    // }

    // /**
    //  * Search by B2B ID
    //  */
    // private function searchByB2bId(string $userId, string $b2bId)
    // {
    //     $profile = BusinessProfile::with('bharatConnect')
    //         ->where('user_id', $userId)
    //         ->where('b2b_id', $b2bId)
    //         ->first();

    //     if ($profile) {
    //         return HttpStatus::success(
    //             'Customer found in existing profile',
    //             $this->formatCompleteResponse($profile, 'existing_profile')
    //         );
    //     }

    //     $existing = BusinessProfile::where('b2b_id', $b2bId)
    //         ->where('user_id', '!=', $userId)
    //         ->where('verified', true)
    //         ->first();

    //     if ($existing) {
    //         return HttpStatus::conflict(
    //             'This business is already linked to another verified user',
    //             [
    //                 'business_id' => $existing->business_id,
    //                 'business_name' => $existing->business_name,
    //             ]
    //         );
    //     }

    //     $easebuzzResult = $this->easebuzzSearch(null, $b2bId);

    //     if (($easebuzzResult['success'] ?? false) === true) {
    //         $webhookData = $this->waitForWebhookData(null, $b2bId, 15);

    //         if ($webhookData) {
    //             $profile = $this->createBusinessProfileFromWebhook($userId, $webhookData, null, $b2bId);

    //             return HttpStatus::success(
    //                 'Customer found via Easebuzz webhook',
    //                 $this->formatCompleteResponse($profile, 'easebuzz_webhook')
    //             );
    //         }
    //     }

    //     return HttpStatus::notFound('Customer details not found');
    // }

    // /**
    //  * Create BusinessProfile + BharatConnect
    //  */
    // private function createBusinessProfileFromWebhook(
    //     string $userId,
    //     $webhookData,
    //     ?string $gstin = null,
    //     ?string $b2bId = null
    // ) {
    //     return DB::transaction(function () use ($userId, $webhookData, $gstin, $b2bId) {

    //         $data = is_array($webhookData) && isset($webhookData[0])
    //             ? $webhookData[0]
    //             : $webhookData;

    //         $finalGstin = $data['gstin'] ?? $gstin;
    //         $finalB2bId = $data['b2b_id'] ?? $b2bId;

    //         // Check existing profile (same user + same gstin + same b2b_id)
    //         $existingProfile = BusinessProfile::with('bharatConnect')
    //             ->where('user_id', $userId)
    //             ->where('gstin', $finalGstin)
    //             ->where('b2b_id', $finalB2bId)
    //             ->first();

    //         if ($existingProfile) {
    //             return $existingProfile;
    //         }

    //         // Create new BusinessProfile
    //         $profile = BusinessProfile::create([
    //             'user_id' => $userId,
    //             'b2b_id' => $finalB2bId,
    //             'easebuuzz_id' => $data['business_id'] ?? null,
    //             'business_name' => $data['business_name'] ?? null,
    //             'trade_name' => $data['legal_name'] ?? null,
    //             'gstin' => $finalGstin,
    //         ]);

    //         // Create BharatConnect only if b2b_id exists
    //         if ($profile->b2b_id) {
    //             BusinessDetailsBharatConnect::create([
    //                 'business_id' => $profile->business_id,
    //                 'b2b_id' => $profile->b2b_id,
    //                 'easebuzz_user_id' => $data['business_id'] ?? null,
    //                 'verification_level' => $data['verification_level'] ?? null,
    //                 'sub_business_b2b_id_description' => $data['b2b_id_description'] ?? null,
    //                 'mcc_code' => $data['mcc_code'] ?? null,
    //                 'kyc_basic_details' => [
    //                     'legal_name' => $data['legal_name'] ?? null,
    //                     'business_name' => $data['business_name'] ?? null,
    //                     'state' => $data['state'] ?? null,
    //                     'pincode' => $data['pincode'] ?? null,
    //                     'gstin' => $finalGstin,
    //                 ],
    //             ]);
    //         }

    //         return BusinessProfile::with('bharatConnect')
    //             ->find($profile->business_id);
    //     });
    // }

    // /**
    //  * Wait for webhook
    //  */
    // private function waitForWebhookData(?string $gstin, ?string $b2bId, int $seconds = 15)
    // {
    //     $key = $gstin
    //         ? 'bharat_connect_search_' . $gstin
    //         : 'bharat_connect_search_' . $b2bId;

    //     $end = time() + $seconds;

    //     while (time() < $end) {
    //         if ($cached = Cache::get($key)) {
    //             Cache::forget($key);
    //             return $cached;
    //         }
    //         usleep(500000);
    //     }

    //     return null;
    // }

    // /**
    //  * Format full response
    //  */
    // private function formatCompleteResponse(BusinessProfile $profile, string $source): array
    // {
    //     return [
    //         'source' => $source,
    //         'business_profile' => [
    //             'business_id' => $profile->business_id,
    //             'user_id' => $profile->user_id,
    //             'business_name' => $profile->business_name,
    //             'trade_name' => $profile->trade_name,
    //             'gstin' => $profile->gstin,
    //             'b2b_id' => $profile->b2b_id,
    //             'easebuuzz_id' => $profile->easebuuzz_id,
    //             'profile_status' => (bool) $profile->profile_status,
    //         ],
    //         'bharat_connect' => $profile->bharatConnect
    //             ? $this->formatBharatConnect($profile->bharatConnect, $profile->business_id)
    //             : null,
    //     ];
    // }

    // /**
    //  * Format BharatConnect
    //  */
    // private function formatBharatConnect(BusinessDetailsBharatConnect $bc, $profileBusinessId): array
    // {
    //     return [
    //         'business_id' => $profileBusinessId,
    //         'b2b_id' => $bc->b2b_id,
    //         'easebuzz_user_id' => $bc->easebuzz_user_id,
    //         'verification_level' => $bc->verification_level,
    //         'sub_business_b2b_id_description' => $bc->sub_business_b2b_id_description,
    //         'mcc_code' => $bc->mcc_code,
    //         'kyc_basic_details' => $bc->kyc_basic_details,
    //     ];
    // }

    // /**
    //  * Easebuzz call
    //  */
    // private function easebuzzSearch(?string $gstin, ?string $b2bId)
    // {
    //     if ($gstin) {
    //         $payload = [
    //             'searchTerm' => $gstin,
    //             'searchParameter' => 'GSTIN',
    //             'requestor_b2b_id' => 'antworks.user.b',
    //         ];
    //     } else {
    //         $payload = [
    //             'searchTerm' => $b2bId,
    //             'searchParameter' => 'B2BID',
    //             'requestor_b2b_id' => 'antworks.user.b',
    //         ];
    //     }

    //     return EasebuzzApi::searchBusiness($payload);
    // }

    // /**
    //  * Digitap fallback
    //  */
    // private function digitapFallback(string $userId, string $gstin)
    // {
    //     $existing = GstDetails::where('gstin', $gstin)
    //         ->where('created_at', '>=', now()->subMonths(3))
    //         ->first();

    //     if ($existing) {
    //         return HttpStatus::success('Customer GST found in database', $existing->GstdataArray());
    //     }

    //     $gstdata = GstHelper::fetchGst($userId, $gstin);

    //     if ($gstdata) {
    //         return HttpStatus::success('Customer GST fetched from Digitap', $gstdata->GstdataArray());
    //     }

    //     return HttpStatus::notFound('Customer details not found');
    // }


    public function searchCustomer(Request $request, $businessId)
    {

        $user = $request->user();

        if (!$user) {
            return HttpStatus::unauthorized('Unauthorized user.');
        }

        $gstin = strtoupper(trim($request->gstin ?? ''));
        $b2bId = trim($request->b2b_id ?? '');

        if (!$gstin && !$b2bId) {
            return HttpStatus::badRequest('Please provide GSTIN or B2B ID');
        }

        $userProfile = BusinessProfile::where('business_id', $businessId)
            ->where('user_id', $user->user_id)
            ->first();

        if (!$userProfile) {
            return HttpStatus::forbidden('Business profile not found for the given ID.');
        }

        $userHasGstin = $userProfile && !empty($userProfile->gstin);
        $userHasB2bId = $userProfile && !empty($userProfile->b2b_id);

        if ($gstin) {
            return $this->searchByGstin($user->user_id, $gstin, $userHasGstin, $userHasB2bId);
        }

        return $this->searchByB2bId($user->user_id, $b2bId);
    }


    /**
     * GSTIN SEARCH
     */
    private function searchByGstin($userId, $gstin, $userHasGstin, $userHasB2bId)
    {

        $profile = BusinessProfile::with('bharatConnect')
            ->where('gstin', $gstin)
            ->first();

        if ($profile) {

            if (!$profile->b2b_id && $userHasB2bId) {

                $easebuzz = $this->easebuzzSearch($gstin, null);

                if (($easebuzz['success'] ?? false) === true) {

                    $webhook = $this->waitForWebhookData($gstin, null);

                    if ($webhook) {

                        $profile = $this->createBusinessProfileFromWebhook(
                            $userId,
                            $webhook,
                            $gstin
                        );

                        return HttpStatus::success(
                            'Customer updated via Easebuzz',
                            $this->formatCompleteResponse($profile, 'easebuzz_update')
                        );
                    }
                }
            }

            return HttpStatus::success(
                'Customer found BusinessProfile',
                $this->formatCompleteResponse($profile, 'existing_profile')
            );
        }


        if ($userHasGstin && !$userHasB2bId) {
            return $this->digitapFallback($userId, $gstin);
        }

        $easebuzz = $this->easebuzzSearch($gstin, null);

        if (($easebuzz['success'] ?? false) === true) {

            $webhook = $this->waitForWebhookData($gstin, null);

            if ($webhook) {

                $profile = $this->createBusinessProfileFromWebhook(
                    $userId,
                    $webhook,
                    $gstin
                );

                return HttpStatus::success(
                    'Customer found via Easebuzz',
                    $this->formatCompleteResponse($profile, 'easebuzz_webhook')
                );
            }
        }

        return $this->digitapFallback($userId, $gstin);
    }


    /**
     * B2B SEARCH
     */
    private function searchByB2bId($userId, $b2bId)
    {

        $profile = BusinessProfile::with('bharatConnect')
            ->where('b2b_id', $b2bId)
            ->first();

        if ($profile) {

            return HttpStatus::success(
                'Customer found BusinessProfile',
                $this->formatCompleteResponse($profile, 'existing_profile')
            );
        }

        $easebuzz = $this->easebuzzSearch(null, $b2bId);

        if (($easebuzz['success'] ?? false) === true) {

            $webhook = $this->waitForWebhookData(null, $b2bId);

            if ($webhook) {

                $profile = $this->createBusinessProfileFromWebhook(
                    $userId,
                    $webhook,
                    null,
                    $b2bId
                );

                return HttpStatus::success(
                    'Customer found via Easebuzz',
                    $this->formatCompleteResponse($profile, 'easebuzz_webhook')
                );
            }
        }

        return HttpStatus::notFound('Customer details not found');
    }


    /**
     * EASEBUZZ SEARCH
     */
    private function easebuzzSearch($gstin = null, $b2bId = null)
    {

        $requestorB2bId = 'antworks.user.b';

        if ($gstin === '09AAHCE1111M1ZZ') {
            $requestorB2bId = 'antworks.user.a';
        }

        if ($gstin === '09AAHCE2222M1ZZ') {
            $requestorB2bId = 'antworks.user.b';
        }

        if ($b2bId === 'antworks.user.a') {
            $requestorB2bId = 'antworks.user.a';
        }

        if ($b2bId === 'antworks.user.b') {
            $requestorB2bId = 'antworks.user.b';
        }

        if ($gstin) {
            $payload = [
                'searchTerm' => $gstin,
                'searchParameter' => 'GSTIN',
                'requestor_b2b_id' => $requestorB2bId
            ];
        } else {
            $payload = [
                'searchTerm' => $b2bId,
                'searchParameter' => 'B2BID',
                'requestor_b2b_id' => $requestorB2bId
            ];
        }

        return EasebuzzApi::searchBusiness($payload);
    }


    /**
     * WAIT FOR WEBHOOK
     */
    private function waitForWebhookData($gstin = null, $b2bId = null, $seconds = 15)
    {

        $key = $gstin
            ? 'bharat_connect_search_' . $gstin
            : 'bharat_connect_search_' . $b2bId;

        $end = time() + $seconds;

        while (time() < $end) {

            if ($data = Cache::get($key)) {

                Cache::forget($key);

                return $data;
            }

            usleep(500000);
        }

        return null;
    }


    /**
     * CREATE PROFILE FROM WEBHOOK
     */
    private function createBusinessProfileFromWebhook($userId, $webhookData, $gstin = null, $b2bId = null)
    {

        return DB::transaction(function () use ($userId, $webhookData, $gstin, $b2bId) {

            $data = is_array($webhookData) && isset($webhookData[0])
                ? $webhookData[0]
                : $webhookData;

            $finalGstin = $data['gstin'] ?? $gstin;
            $finalB2bId = $data['b2b_id'] ?? $b2bId;
            $easebuzzUserId = $data['business_id'] ?? null;

            $profile = BusinessProfile::create([
                'user_id' => $userId,
                'b2b_id' => $finalB2bId,
                'easebuuzz_id' => $easebuzzUserId,
                'business_name' => $data['business_name'] ?? null,
                'trade_name' => $data['legal_name'] ?? null,
                'gstin' => $finalGstin,
                'profile_status' => 'false'
            ]);

            if ($profile->b2b_id) {

                BusinessDetailsBharatConnect::create([
                    'business_id' => $profile->business_id,
                    'b2b_id' => $profile->b2b_id,
                    'easebuzz_user_id' => $easebuzzUserId,
                    'verification_level' => $data['verification_level'] ?? null,
                    'sub_business_b2b_id_description' => $data['b2b_id_description'] ?? null,
                    'mcc_code' => $data['mcc_code'] ?? null,
                    'kyc_basic_details' => json_encode([
                        'legal_name' => $data['legal_name'] ?? null,
                        'business_name' => $data['business_name'] ?? null,
                        'state' => $data['state'] ?? null,
                        'pincode' => $data['pincode'] ?? null,
                        'gstin' => $finalGstin,
                    ])
                ]);
            }

            return BusinessProfile::with('bharatConnect')
                ->find($profile->business_id);
        });
    }


    /**
     * RESPONSE FORMAT
     */
    private function formatCompleteResponse(BusinessProfile $profile, $source)
    {

        return [
            'source' => $source,
            'business_id' => $profile->business_id,
            'user_id' => $profile->user_id,
            'business_name' => $profile->business_name,
            'trade_name' => $profile->trade_name,
            'gstin' => $profile->gstin,
            'b2b_id' => $profile->b2b_id,
            'easebuuzz_id' => $profile->easebuuzz_id,
            'profile_status' => (bool)$profile->profile_status,
            'bharat_connect' => $profile->bharatConnect
                ? $this->formatBharatConnect($profile->bharatConnect, $profile->business_id)
                : null
        ];
    }


    /**
     * FORMAT BHARAT CONNECT
     */
    private function formatBharatConnect($bc, $businessId)
    {

        $kycDetails = $bc->kyc_basic_details;

        if (is_string($kycDetails)) {
            $kycDetails = json_decode($kycDetails, true);
        }

        return [
            'business_id' => $businessId,
            'b2b_id' => $bc->b2b_id,
            'easebuzz_user_id' => $bc->easebuzz_user_id,
            'verification_level' => $bc->verification_level,
            'sub_business_b2b_id_description' => $bc->sub_business_b2b_id_description,
            'mcc_code' => $bc->mcc_code,
            'kyc_basic_details' => $kycDetails,
        ];
    }


    /**
     * DIGITAP FALLBACK
     */
    private function digitapFallback($userId, $gstin)
    {

        $existing = GstDetails::where('gstin', $gstin)
            ->where('created_at', '>=', now()->subMonths(3))
            ->first();

        if ($existing) {

            return HttpStatus::success(
                'GST found in database',
                $existing->GstdataArray()
            );
        }

        $gstdata = GstHelper::fetchGst($userId, $gstin);

        if ($gstdata) {

            return HttpStatus::success(
                'GST fetched from Digitap',
                $gstdata->GstdataArray()
            );
        }

        return HttpStatus::notFound('Customer not found');
    }

    //️ LOCAL CUSTOMER SEARCH
    public function globalSearchCustomer(Request $request, $businessId)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }

            $business = BusinessProfile::where('business_id', $businessId)
                ->where('user_id', $user->user_id)
                ->first();

            if (!$business) {
                return HttpStatus::forbidden('Business profile not found for the given ID.');
            }

            $search = trim($request->input('search'));

            if (empty($search)) {
                return HttpStatus::badRequest('Provide search keyword');
            }

            $search = strtoupper($search);

            $customers = Customer::with('addresses')
                ->where(function ($q) use ($search) {
                    $q->where(DB::raw('TRIM(gstin)'), 'like', "%{$search}%")
                        ->orWhere(DB::raw('TRIM(customer_name)'), 'like', "%{$search}%")
                        ->orWhere(DB::raw('TRIM(email)'), 'like', "%{$search}%")
                        ->orWhere(DB::raw('TRIM(phone)'), 'like', "%{$search}%")
                        ->orWhere(DB::raw('TRIM(bharat_connect_b2b_id)'), 'like', "%{$search}%");
                })
                ->orderBy('created_at', 'desc')
                ->limit(20)
                ->get();

            if ($customers->isEmpty()) {
                return HttpStatus::notFound('Customer details not found');
            }

            return HttpStatus::success('Customer details found', [
                'customers' => $customers
            ]);
        } catch (\Throwable $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}
