<?php

namespace App\Helpers\Validation;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class OtpValidator
{
    /**
     * Normalize Indian mobile number (remove +91, 91, 0, etc.)
     */
    private static function normalizeMobile(?string $mobile): ?string
    {
        if (!$mobile) return null;
        $mobile = preg_replace('/[^0-9]/', '', $mobile);
        $mobile = preg_replace('/^(91|0)/', '', $mobile);
        return substr($mobile, -10);
    }

    /**
     * Validate OTP sending input (mobile + source)
     */
    public static function sendOtp(Request $request)
    {
        if ($request->has('mobile')) {
            $request->merge([
                'mobile' => self::normalizeMobile($request->input('mobile'))
            ]);
        }

        $rules = [
            'mobile' => 'required|digits:10',
            'source' => 'required|string|in:user_login,admin_login',
        ];

        $messages = [
            'mobile.required' => 'Mobile number is required.',
            'mobile.digits'   => 'Mobile number must be exactly 10 digits.',
            'source.required' => 'Source is required.',
            'source.in'       => 'Invalid source. Allowed values: user_login, admin_login.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }



    /**
     * Validate OTP verification input
     */
    public static function verifyOtp($request)
    {
        $rules = [
            'otp_id'   => 'required|uuid|exists:otp_verifications,otp_id',
            'otp_code' => 'required|digits:6',
        ];

        $messages = [
            'otp_id.required' => 'OTP ID is required.',
            'otp_id.exists'   => 'Invalid OTP request.',
            'otp_code.required' => 'OTP code is required.',
            'otp_code.digits' => 'OTP must be 6 digits.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    /**
     * Validate Refresh Token request
     */
    public static function refreshToken(Request $request)
    {
        $rules = [
            'refresh_token' => 'required|string|min:20|max:128',
        ];

        $messages = [
            'refresh_token.required' => 'Refresh token is required.',
            'refresh_token.string'   => 'Invalid token format.',
            'refresh_token.min'      => 'Invalid refresh token length.',
            'refresh_token.max'      => 'Invalid refresh token length.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}
