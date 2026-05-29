<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\BusinessProfile;
use App\Models\GstDetails;
use App\Helpers\Gst\GstHelper;
use Illuminate\Support\Facades\DB;
use Exception;

class CustomerSearchService
{
    /**
     * Route 1: Search New Customer (Local DB -> Verified Profiles -> Local GST -> Digitap -> Fresh Local GST)
     */
    public function searchNewCustomer(string $businessId, string $userId, ?string $gstin, ?string $b2bId): array
    {
        // 1. SECURITY CHECK: Verify user actually owns this business
        $sellerProfile = $this->verifyBusinessOwnership($businessId, $userId);

        $gstin = $gstin ? strtoupper(trim($gstin)) : null;
        $b2bId = $b2bId ? trim($b2bId) : null;

        // Step 1: Check Existing Customer Table
        $existingCustomer = Customer::with('addresses')
            ->where('business_id', $sellerProfile->business_id)
            ->where(function ($query) use ($gstin, $b2bId) {
                if ($gstin) $query->where('gstin', $gstin);
                if ($b2bId) $query->orWhere('bharat_connect_b2b_id', $b2bId);
            })->first();

        if ($existingCustomer) {
            $data = $this->formatToStandardResponse($existingCustomer, $sellerProfile->business_id);
            if (!empty($data['customer_name'])) {
                return ['source' => 'existing_customer_table', 'data' => $data];
            }
        }

        // Step 2: Search in Verified Business Profiles
        $verifiedProfile = BusinessProfile::where('verified', 1)
            ->where(function ($query) use ($gstin, $b2bId) {
                if ($b2bId) $query->where('b2b_id', $b2bId);
                elseif ($gstin) $query->where('gstin', $gstin);
            })->first();

        if ($verifiedProfile) {
            $data = $this->formatToStandardResponse($verifiedProfile, $sellerProfile->business_id);
            if (!empty($data['customer_name'])) {
                return ['source' => 'verified_business_profile', 'data' => $data];
            }
        }

        // Step 3: Fallback to Local GST & Digitap APIs
        if ($gstin) {
            // First Attempt: Check Local GST DB
            $localGst = GstDetails::where('gstin', $gstin)
                ->where('created_at', '>=', now()->subMonths(3))
                ->first();
                
            if ($localGst) {
                $data = $this->formatToStandardResponse($localGst, $sellerProfile->business_id);
                if (!empty($data['customer_name'])) {
                    return ['source' => 'local_gst_database', 'data' => $data];
                }
            }

            // Second Attempt: Call Digitap API
            $digitapGst = GstHelper::fetchGst($sellerProfile->user_id, $gstin);
            
            if ($digitapGst) {
                $freshLocalGst = GstDetails::where('gstin', $gstin)
                    ->orderBy('created_at', 'desc') 
                    ->first();

                if ($freshLocalGst) {
                    $data = $this->formatToStandardResponse($freshLocalGst, $sellerProfile->business_id);
                    // 🔒 STRICT VALIDITY CHECK: Must have a name to be considered valid
                    if (!empty($data['customer_name'])) {
                        return ['source' => 'digitap_api', 'data' => $data];
                    }
                }
            }
        }
        throw new Exception("Details not found. Please check the search value.", 404);
    }

    /**
     * Route 2: Search Existing Customer (Global Search in local DB)
     */
    public function searchExistingCustomer(string $businessId, string $userId, string $searchTerm)
    {
        // 1. SECURITY CHECK: Verify user actually owns this business
        $sellerProfile = $this->verifyBusinessOwnership($businessId, $userId);

        $search = trim($searchTerm);

        return Customer::with('addresses')
            ->where('business_id', $sellerProfile->business_id) // STRICT LOCK 
            ->where(function ($q) use ($search) {
                $q->where('gstin', 'LIKE', "%{$search}%")
                    ->orWhere('customer_name', 'LIKE', "%{$search}%")
                    ->orWhere('email', 'LIKE', "%{$search}%")
                    ->orWhere('phone', 'LIKE', "%{$search}%")
                    ->orWhere('bharat_connect_b2b_id', 'LIKE', "%{$search}%");
            })
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get();
    }

    // ==========================================
    // PRIVATE HELPERS
    // ==========================================

    /**
     * Verifies if the business_id belongs to the logged-in user_id
     */
    private function verifyBusinessOwnership(string $businessId, string $userId): BusinessProfile
    {
        $business = BusinessProfile::where('business_id', $businessId)
            ->where('user_id', $userId)
            ->first();

        if (!$business) {
            throw new Exception("Unauthorized: You do not have access to this business profile.", 403);
        }

        return $business;
    }

    /**
     * Unified Formatter: Transforms Models or GST arrays into ONE standard output
     */
    private function formatToStandardResponse($sourceData, $businessId, $isGstArray = false): array
    {
        $response = [
            'customer_id' => null,
            'business_id' => $businessId,
            'bharat_connect_b2b_id' => null,
            'customer_name' => null,
            'gstin' => null,
            'email' => null,
            'phone' => null,
            'counterparty_flag' => false,
            'created_at' => null,
            'updated_at' => null,
            'easebuuzz_id' => null,
            'addresses' => []
        ];

        // 1. If it's an existing Customer Model
        if ($sourceData instanceof Customer) {
            $response['customer_id'] = $sourceData->customer_id;
            $response['bharat_connect_b2b_id'] = $sourceData->bharat_connect_b2b_id;
            $response['customer_name'] = $sourceData->customer_name;
            $response['gstin'] = $sourceData->gstin;
            $response['email'] = $sourceData->email;
            $response['phone'] = $sourceData->phone;
            $response['created_at'] = $sourceData->created_at;
            $response['updated_at'] = $sourceData->updated_at;
            $response['easebuuzz_id'] = $sourceData->easebuuzz_id;
            $response['addresses'] = $sourceData->addresses;
            return $response;
        }

        // 2. If it's a BusinessProfile Model
        if ($sourceData instanceof BusinessProfile) {
            $response['bharat_connect_b2b_id'] = $sourceData->b2b_id;
            $response['easebuuzz_id'] = $sourceData->easebuuzz_id;
            $response['customer_name'] = $sourceData->trade_name ?? $sourceData->business_name;
            $response['gstin'] = $sourceData->gstin;
            $response['email'] = $sourceData->primary_email;
            $response['phone'] = (string) $sourceData->bank_linked_mobile;

            $addressStr = is_string($sourceData->primary_address) ? json_decode($sourceData->primary_address, true) : $sourceData->primary_address;
            if ($addressStr) {
                $response['addresses'][] = $this->createMockAddress($addressStr['address_line_1'] ?? null, $addressStr['city'] ?? null, $addressStr['state'] ?? null, $addressStr['pin_code'] ?? $addressStr['pincode'] ?? null);
            }
            return $response;
        }

        // 3. & 4. GST Details (DB Model or Digitap API Array)
        if ($sourceData instanceof GstDetails || $isGstArray || is_array($sourceData)) {
            // Normalize data whether it's an array or an object
            $data = $sourceData instanceof GstDetails ? $sourceData->toArray() : $sourceData;

            $response['customer_name'] = $data['trade_name'] ?? $data['legal_name'] ?? $data['tradeName'] ?? $data['legalName'] ?? null;
            $response['gstin'] = $data['gstin'] ?? null;

            $email = $data['contacted_email'] ?? $data['email'] ?? null;
            $phone = $data['contacted_mobile'] ?? $data['mobile'] ?? null;

            // Handle root level N/A
            if (in_array(strtoupper(trim((string)$email)), ['NA', 'N/A', ''])) $email = null;
            if (in_array(strtoupper(trim((string)$phone)), ['NA', 'N/A', ''])) $phone = null;

            $response['email'] = $email;
            $response['phone'] = $phone ? (string)$phone : null;

            // 🚀 BUILD AN ARRAY OF EVERY POSSIBLE ADDRESS LOCATION
            $addressBlocks = [];

            // A. Primary Places
            if (!empty($data['primary_business_place'])) $addressBlocks[] = $data['primary_business_place'];
            if (!empty($data['pradr'])) $addressBlocks[] = $data['pradr'];
            if (!empty($data['principal_place_of_business'])) $addressBlocks[] = $data['principal_place_of_business'];

            // B. Additional Places (Fallback if Primary is empty)
            if (!empty($data['adadr']) && is_array($data['adadr'])) {
                $addressBlocks = array_merge($addressBlocks, $data['adadr']);
            }
            if (!empty($data['additional_business_places'])) {
                $addl = $data['additional_business_places'];
                while (is_string($addl)) {
                    $clean = stripslashes(trim($addl, '"\''));
                    $dec = json_decode($clean, true) ?? json_decode($addl, true);
                    if (is_array($dec)) {
                        $addl = $dec;
                        break;
                    }
                    break;
                }
                if (is_array($addl)) $addressBlocks = array_merge($addressBlocks, $addl);
            }

            // C. Ultimate Fallback: The root object itself
            $addressBlocks[] = $data;

            // 🚀 SCAN THROUGH BLOCKS UNTIL WE FIND A VALID ADDRESS
            foreach ($addressBlocks as $block) {
                // Unwrap JSON strings
                while (is_string($block)) {
                    $clean = stripslashes(trim($block, '"\''));
                    $decoded = json_decode($clean, true);
                    if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                        $block = $decoded;
                        break;
                    }
                    $decoded = json_decode($block, true);
                    if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                        $block = $decoded;
                    } else {
                        break;
                    }
                }

                if (!is_array($block)) continue;

                // Extract nested Email/Phone if root was empty
                $nestedEm = $block['em'] ?? null;
                $nestedMb = $block['mb'] ?? null;
                if (empty($response['email']) && !in_array(strtoupper(trim((string)$nestedEm)), ['NA', 'N/A', ''])) $response['email'] = $nestedEm;
                if (empty($response['phone']) && !in_array(strtoupper(trim((string)$nestedMb)), ['NA', 'N/A', ''])) $response['phone'] = (string)$nestedMb;

                $addrObj = $block['addr'] ?? $block;
                $adrStr = $block['adr'] ?? $block['address_line_1'] ?? null;

                // Stitch together if adrStr is empty or NA
                if (empty($adrStr) || in_array(strtoupper(trim((string)$adrStr)), ['NA', 'N/A'])) {
                    if (is_array($addrObj)) {
                        $adrParts = [
                            $addrObj['bno'] ?? $addrObj['building_no'] ?? null,
                            $addrObj['flno'] ?? $addrObj['floor_no'] ?? null,
                            $addrObj['bnm'] ?? $addrObj['building_name'] ?? null,
                            $addrObj['st'] ?? $addrObj['street'] ?? null,
                            $addrObj['loc'] ?? $addrObj['city'] ?? null,
                            $addrObj['dst'] ?? $addrObj['district'] ?? null,
                            $addrObj['stcd'] ?? $addrObj['state'] ?? null,
                            $addrObj['pncd'] ?? $addrObj['pincode'] ?? null
                        ];

                        $validParts = array_filter($adrParts, function ($val) {
                            return !empty($val) && !in_array(strtoupper(trim((string)$val)), ['NA', 'N/A']);
                        });
                        $adrStr = implode(", ", $validParts);
                    }
                }

                // If we successfully built an address string, map it and break the loop!
                if (!empty($adrStr) && !in_array(strtoupper(trim((string)$adrStr)), ['NA', 'N/A'])) {
                    $city = $addrObj['city'] ?? $addrObj['loc'] ?? $addrObj['dst'] ?? null;
                    $state = $addrObj['state'] ?? $addrObj['stcd'] ?? null;
                    $pincode = $addrObj['pincode'] ?? $addrObj['pncd'] ?? null;

                    // Regex fallback for pincode
                    if (!$pincode && preg_match('/\b(\d{6})\b/', $adrStr, $matches)) {
                        $pincode = $matches[1];
                    }

                    // Smart parsing for City/State
                    if (!$city || !$state) {
                        $parts = array_values(array_filter(array_map('trim', explode(',', $adrStr))));
                        $count = count($parts);
                        if ($count >= 3 && preg_match('/^\d{6}$/', $parts[$count - 1])) {
                            $state = $state ?? $parts[$count - 2];
                            $city = $city ?? $parts[$count - 3];
                        } elseif ($count >= 2) {
                            $state = $state ?? $parts[$count - 1];
                            $city = $city ?? $parts[$count - 2];
                        }
                    }

                    $response['addresses'][] = $this->createMockAddress($adrStr, $city, $state, $pincode);
                    break; // STOP SEARCHING! We found the address.
                }
            }

            return $response;
        }

        return $response;
    }

    private function createMockAddress($line1, $city, $state, $pincode): array
    {
        return [
            'address_id' => null,
            'customer_id' => null,
            'easebuzz_id' => null,
            'address_line_1' => $line1 ?? 'Address not available',
            'address_line_2' => null,
            'address_line_3' => null,
            'city' => $city,
            'state' => $state,
            'pincode' => $pincode,
            'country' => 'India',
            'address_type' => 'BOTH',
            'created_at' => null,
            'updated_at' => null
        ];
    }
}
