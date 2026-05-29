<?php

namespace App\Helpers\Validation;

use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class EaseBuzz
{

    public static function validateOnBoard($request)
    {
        $rules = [
            "business_id" => "required|string|exists:business_profiles,business_id",
        ];

        $messages = [
            "business_id.required" => "Business ID is required",
            "business_id.exists"   => "Business ID does not exist",
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function validateMapBusiness($request)
    {
        $rules = [
            "requestor_business_id" => "required|exists:business_profiles,business_id",
            "counterparty_business_id" => "required|exists:business_profiles,business_id",
        ];

        $messages = [
            "requestor_business_id.required" => "Requestor Business ID is required",
            "requestor_business_id.exists"   => "Requestor Business not found",
            "counterparty_business_id.required" => "Counterparty Business ID is required",
            "counterparty_business_id.exists"   => "Counterparty Business not found",
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        if ($request->requestor_business_id === $request->counterparty_business_id) {
            return "Requester and Counterparty cannot be same";
        }

        return true;
    }

    public static function validateCustomerAddress(array $data)
    {
        $rules = [
            'customer_id' => 'required|uuid|exists:customers,customer_id',
            'address_line_1' => 'required|string|max:255',
            'address_line_2' => 'required|string|max:255',
            'address_line_3' => 'nullable|string|max:255',
            'city' => 'required|string|max:100',
            'state' => 'required|string|max:100',
            'pincode' => ['required', 'regex:/^[1-9][0-9]{5}$/'],
            'address_type' => 'nullable|string|in:BILLING,SHIPPING,BOTH,OTHER',
        ];

        $messages = [
            'customer_id.required' => 'Customer ID is required.',
            'customer_id.uuid' => 'Customer ID must be a valid UUID.',
            'customer_id.exists' => 'Customer not found in the system.',
            'address_line_1.required' => 'Address Line 1 is required.',
            'address_line_1.string' => 'Address Line 1 must be a string.',
            'address_line_1.max' => 'Address Line 1 cannot exceed 255 characters.',
            'address_line_2.required' => 'Address Line 2 is required.',
            'address_line_2.string' => 'Address Line 2 must be a string.',
            'address_line_2.max' => 'Address Line 2 cannot exceed 255 characters.',
            'address_line_3.string' => 'Address Line 3 must be a string.',
            'address_line_3.max' => 'Address Line 3 cannot exceed 255 characters.',
            'city.required' => 'City is required.',
            'city.string' => 'City must be a string.',
            'city.max' => 'City cannot exceed 100 characters.',
            'state.required' => 'State is required.',
            'state.string' => 'State must be a string.',
            'state.max' => 'State cannot exceed 100 characters.',
            'pincode.required' => 'Pincode is required.',
            'pincode.regex' => 'Pincode must be a valid 6-digit number.',
            'address_type.in' => 'Address type must be one of BILLING, SHIPPING, BOTH, or OTHER.',
        ];

        $validator = Validator::make($data, $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    /**
     * Normalize address type for API and database
     *
     * @param string|null $type
     * @param string $format 'api' for lowercase (Easebuzz API), 'db' for uppercase (database)
     * @return string
     */
    public static function normalizeAddressType(?string $type, string $format = 'db'): string
    {
        $originalType = $type;
        $type = strtoupper($type ?? 'OTHER');

        // API mapping (lowercase) - BOTH and OTHER both map to "other"
        $apiMap = [
            'BILLING' => 'billing',
            'SHIPPING' => 'shipping',
            'BOTH' => 'other',     // BOTH maps to "other" for API
            'OTHER' => 'other'      // OTHER maps to "other" for API
        ];

        // Database mapping (uppercase) - BOTH and OTHER both map to "BOTH"
        $dbMap = [
            'BILLING' => 'BILLING',
            'SHIPPING' => 'SHIPPING',
            'BOTH' => 'BOTH',       // BOTH maps to "BOTH" for database
            'OTHER' => 'BOTH'        // OTHER maps to "BOTH" for database
        ];

        $result = '';

        // Determine which format to return
        if ($format === 'api') {
            $result = $apiMap[$type] ?? 'other';
        } else {
            $result = $dbMap[$type] ?? 'BOTH';
        }

        // Log for debugging
        Log::channel('bharat_connect')->info('Address type normalization', [
            'original_type' => $originalType,
            'normalized_type' => $type,
            'format' => $format,
            'result' => $result
        ]);

        return $result;
    }
}
