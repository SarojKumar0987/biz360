<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use Laravel\Sanctum\PersonalAccessToken;
use App\Models\OtpVerification;
use App\Models\BusinessUser;
use App\Models\AdminUser;
use App\Models\AccountAggregatorReport;
use App\Models\BankAccountVerification;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use App\Helpers\Validation\OtpValidator;
use App\Helpers\Otp\Otpsend;
use Illuminate\Support\Str;
use Exception;

class OtpRequestController extends Controller
{
    /**
     * SEND OTP for user login
     */
    public function userSendOtp(Request $request)
    {
        try {
            $validation = OtpValidator::sendOtp($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            return Otpsend::sendOtp(
                mobile: $request->mobile,
                source: $request->source,
                successMessage: 'OTP sent successfully.'
            );
        } catch (Exception $e) {
            Log::error('Send OTP Error', [
                'message' => $e->getMessage(),
                'file'    => $e->getFile(),
                'line'    => $e->getLine(),
            ]);

            return HttpStatus::serverError('Something went wrong while sending OTP.');
        }
    }

    /**
     * VERIFY OTP for user login
     */
    public function userVerifyOtp(Request $request)
    {
        try {
            // Validate OTP input
            $validation = OtpValidator::verifyOtp($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            $otp = OtpVerification::find($request->otp_id);
            if (!$otp) return HttpStatus::notFound("OTP not found.");
            if ($otp->isExpired()) return HttpStatus::gone("OTP expired.");
            if (!Hash::check($request->otp_code, $otp->otp_code)) {
                return HttpStatus::unauthorized("Invalid OTP.");
            }

            // Mark OTP as verified
            $otp->update([
                'is_verified' => true,
                'verified_at' => now()
            ]);

            // Create or fetch business user
            $businessUser = BusinessUser::firstOrCreate(
                ['mobile' => $otp->contact_value],
                ['user_id' => (string) Str::uuid(), 'status' => 'pending']
            );

            // Fetch GST
            $gst = $businessUser->gstDetails()->first();

            // Fetch all business profiles
            $businessProfiles = $businessUser->businessProfiles()->get();

            // Build business data with onboarding_status per business
            $businessData = $businessProfiles->map(function ($profile) use ($gst) {

                $fetchStatus = AccountAggregatorReport::where('business_id', $profile->business_id)
                    ->latest('created_at')
                    ->value('fetch_status');
                // ->first(); full row is not needed, just fetch the status


                $bankVerification = BankAccountVerification::where('business_id', $profile->business_id)
                    ->first();

                // Default status
                $status = "New";

                // GST & profile logic
                if (
                    !empty($gst?->gstin) &&
                    strtolower($gst?->gst_status ?? '') === 'active' &&
                    strtolower($profile?->profile_status ?? '') === 'active'
                ) {
                    $status = 'Gstin';
                }

                if ($fetchStatus) {
                    if ($fetchStatus === "success") {
                        $status = "AA";
                    } elseif ($fetchStatus === "failed") {
                        $status = "Gstin";
                    }
                }

                // Bank linking logic
                if ($fetchStatus === "success") {
                    if (
                        !$profile?->verified &&
                        $bankVerification?->verification_status === 'pending'
                    ) {
                        $status = 'bank_link';
                    } elseif (
                        $profile?->verified &&
                        $bankVerification?->verification_status === 'success'
                    ) {
                        $status = 'completed';
                    } elseif (
                        !$profile?->verified &&
                        $bankVerification?->verification_status === 'failed'
                    ) {
                        $status = 'upload_document';
                    }
                }

                return [
                    'business_id'       => $profile->business_id,
                    'business_name'     => $profile->business_name,
                    'onboarding_status' => $status,
                ];
            });

            // Revoke old tokens
            PersonalAccessToken::where('tokenable_id', $businessUser->getKey())
                ->where('tokenable_type', BusinessUser::class)
                ->delete();

            // Generate new token
            $tokenObj = $businessUser->createToken("businessuser-login");
            $plainToken = $tokenObj->plainTextToken;
            $accessToken = explode("|", $plainToken)[1];

            $personalToken = $tokenObj->accessToken;
            $personalToken->expires_at = now()->addHours(6);

            $refreshToken = Str::random(64);
            $personalToken->refresh_token = hash('sha256', $refreshToken);
            $personalToken->refresh_expires_at = now()->addDays(7);
            $personalToken->save();

            return HttpStatus::success("OTP verified successfully.", [
                'user_id'            => $businessUser->user_id,
                'businesses'         => $businessData,
                'access_token'       => $accessToken,
                'refresh_token'      => $refreshToken,
                'access_expires_at'  => $personalToken->expires_at->toISOString(),
                'refresh_expires_at' => $personalToken->refresh_expires_at->toISOString(),
            ]);
        } catch (Exception $e) {
            Log::error("OTP verification error: " . $e->getMessage());
            return HttpStatus::serverError("Something went wrong. Please try again.");
        }
    }

    /**
     * SEND OTP to admin mobile
     */
    public function adminSendOtp(Request $request)
    {
        try {
            $validation = OtpValidator::sendOtp($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            $admin = AdminUser::where('phone', $request->mobile)->first();
            if (!$admin) {
                return HttpStatus::unauthorized('Unauthorized Access');
            }

            return Otpsend::sendOtp(
                mobile: $request->mobile,
                source: $request->source,
                successMessage: 'Admin OTP sent successfully.'
            );
        } catch (Exception $e) {
            Log::error('Send Admin OTP Error', [
                'message' => $e->getMessage(),
                'file'    => $e->getFile(),
                'line'    => $e->getLine(),
            ]);

            return HttpStatus::serverError('Failed to send Admin OTP.');
        }
    }

    /**
     * VERIFY OTP and login admin
     */
    public function adminVerifyOtp(Request $request)
    {
        try {
            $validation = OtpValidator::verifyOtp($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            $otp = OtpVerification::find($request->otp_id);
            if (!$otp) return HttpStatus::notFound("OTP not found.");

            if ($otp->isExpired()) return HttpStatus::gone("OTP expired.");

            if (!Hash::check($request->otp_code, $otp->otp_code)) {
                return HttpStatus::unauthorized("Invalid OTP.");
            }

            // Mark OTP as verified
            $otp->update([
                'is_verified' => true,
                'verified_at' => now()
            ]);

            $admin = AdminUser::where('phone', $otp->contact_value)->firstOrFail();

            // Revoke previous tokens
            PersonalAccessToken::where('tokenable_id', $admin->admin_id)
                ->where('tokenable_type', AdminUser::class)
                ->delete();

            // Create access token
            $tokenObj = $admin->createToken('admin-login');
            $plainToken = $tokenObj->plainTextToken;
            $accessToken = explode('|', $plainToken)[1];

            // Set token expiry and refresh token
            $personalToken = $tokenObj->accessToken;
            $personalToken->expires_at = now()->addHours(6);
            $refreshToken = Str::random(64);
            $personalToken->refresh_token = hash('sha256', $refreshToken);
            $personalToken->refresh_expires_at = now()->addDays(7);
            $personalToken->save();

            return HttpStatus::success("Admin OTP verified successfully", [
                'admin_id'           => $admin->admin_id,
                'admin_role'         => $admin->user_role,
                'is_enabled_2fa'     => $admin->is_enabled_2fa,
                'access_token'       => $accessToken,
                'refresh_token'      => $refreshToken,
                'access_expires_at'  => $personalToken->expires_at->toISOString(),
                'refresh_expires_at' => $personalToken->refresh_expires_at->toISOString(),
            ]);
        } catch (Exception $e) {
            Log::error("Verify Admin OTP Error: {$e->getMessage()}");
            return HttpStatus::serverError("Something went wrong. Please try again.");
        }
    }

    /**
     * REFRESH TOKEN
     */
    public function refreshToken(Request $request)
    {
        try {
            // 1. Validate request
            $request->validate([
                'refresh_token' => 'required|string',
            ]);

            // 2. Hash refresh token
            $hashedRefresh = hash('sha256', $request->refresh_token);

            // 3. Find token
            $personalToken = PersonalAccessToken::where('refresh_token', $hashedRefresh)->first();

            if (!$personalToken) {
                return HttpStatus::unauthorized('Invalid refresh token.');
            }

            // 4. Check refresh expiry (7 days)
            if (
                $personalToken->refresh_expires_at &&
                now()->greaterThan($personalToken->refresh_expires_at)
            ) {
                return HttpStatus::unauthorized('Refresh token expired.');
            }

            // 5. Get token owner
            $user = $personalToken->tokenable;
            if (!$user) {
                return HttpStatus::unauthorized('Invalid token owner.');
            }

            // 6. Rotate token (delete old)
            $personalToken->delete();

            // 7. Create new token based on user type
            $tokenObj = $user instanceof AdminUser
                ? $user->createToken('admin-login')
                : $user->createToken('businessuser-login');

            $plainToken = $tokenObj->plainTextToken;
            $accessToken = explode('|', $plainToken)[1];

            // 8. Generate new refresh token
            $refreshToken = Str::random(64);

            // 9. Save token metadata
            $tokenModel = $tokenObj->accessToken;
            $tokenModel->expires_at = now()->addMinutes(15);
            $tokenModel->refresh_token = hash('sha256', $refreshToken);
            $tokenModel->refresh_expires_at = now()->addDays(7);
            $tokenModel->save();

            return HttpStatus::success('Token refreshed successfully.', [
                'access_token'       => $accessToken,
                'refresh_token'      => $refreshToken,
                'access_expires_at'  => $tokenModel->expires_at->toISOString(),
                'refresh_expires_at' => $tokenModel->refresh_expires_at->toISOString(),
            ]);
        } catch (Exception $e) {
            Log::error('Refresh Token Error', [
                'message' => $e->getMessage(),
                'trace'   => $e->getTraceAsString(),
                'ip'      => $request->ip(),
            ]);

            return HttpStatus::serverError('Something went wrong. Please try again.');
        }
    }


    /**
     * LOGOUT
     */
    public function logout(Request $request)
    {
        try {

            $user = $request->user();
            PersonalAccessToken::where('tokenable_id', $user->user_id)
                ->where('tokenable_type', BusinessUser::class)
                ->delete();

            return HttpStatus::success("Logged out successfully.");
        } catch (Exception $e) {
            Log::error("Logout Error: " . $e->getMessage());
            return HttpStatus::serverError("Something went wrong: " . $e->getMessage());
        }
    }
}
