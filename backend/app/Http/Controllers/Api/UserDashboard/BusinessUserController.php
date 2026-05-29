<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Models\GstDetails;
use App\Models\BusinessUser;
use App\Models\BankAccountVerification;
use App\Models\BusinessProfile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Hash;
use App\Helpers\Validation\BusinessUserValidation;
use App\Helpers\EmailOtpService;
use App\Helpers\Gst\GstHelper;
use Exception;
use App\Http\Traits\AuthenticatesBusiness;

class BusinessUserController extends Controller
{
    use AuthenticatesBusiness;
    /**
     * Send email OTP for BusinessUser
     */
    public function sendBusinessUserOtp(Request $request, $userId)
    {
        $user = BusinessUser::find($userId);
        if (!$user) {
            return HttpStatus::notFound("User not found.");
        }

        // If new email is provided and different from current
        if ($request->filled('email') && $request->email !== $user->email) {

            // Validate email format
            $validation = BusinessUserValidation::emailOtp($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            // Check duplicate email in BusinessUser table
            $emailExists = BusinessUser::where('email', trim($request->email))
                ->where('user_id', '!=', $user->user_id)
                ->exists();

            if ($emailExists) {
                return HttpStatus::conflict("This email is already registered with another account.");
            }

            // Update email if unique
            $user->update([
                'email' => trim($request->email),
                'email_verified_at' => null
            ]);
        }

        if (!$user->email) {
            return HttpStatus::unprocessableEntity("Email not found.");
        }

        if ($user->isEmailVerified()) {
            return HttpStatus::success("Email already verified.", [
                'email' => $user->email
            ]);
        }

        return EmailOtpService::send($user->email);
    }

    /**
     * Verify email OTP for BusinessUser
     */
    public function verifyBusinessUserOtp(Request $request, $userId)
    {
        // Validate OTP input
        $validation = BusinessUserValidation::emailVerifyOtp($request);
        if ($validation !== true) {
            return HttpStatus::badRequest($validation);
        }

        $user = BusinessUser::find($userId);
        if (!$user) {
            return HttpStatus::notFound("User not found.");
        }

        if (!$user->email) {
            return HttpStatus::unprocessableEntity("Email not found.");
        }

        $verified = EmailOtpService::verify($user->email, $request->otp);
        if ($verified !== true) {
            return $verified;
        }

        $user->update([
            'email_verified_at' => now()
        ]);

        return HttpStatus::success("Email verified successfully.");
    }

    /**
     * Update Business User Details (Only After OTP Verification)
     */
    public function updateBusinessUser(Request $request, $userId)
    {
        try {
            // Pass $userId to validation
            $validation = BusinessUserValidation::businessUser($request, $userId);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            $user = BusinessUser::where('user_id', $userId)->first();
            if (!$user) {
                return HttpStatus::notFound("User not found.");
            }

            if (empty($user->email)) {
                return HttpStatus::unprocessableEntity("Email not found.");
            }

            // Ensure email is verified
            if (
                method_exists($user, 'isEmailVerified') &&
                !$user->isEmailVerified() &&
                !EmailOtpService::isVerified($user->email)
            ) {
                return HttpStatus::unauthorized("Please verify your email first.");
            }

            // Update user
            $user->update([
                'name'      => $request->name,
                'user_name' => $request->user_name,
                'password'  => Hash::make($request->password),
                'status'    => $user->status === 'pending' ? 'active' : $user->status,
            ]);

            EmailOtpService::clear($user->email);

            return HttpStatus::success("Profile updated successfully.", [
                'user' => $user
            ]);
        } catch (\Throwable $e) {
            Log::error('UpdateBusinessUser Error', [
                'message' => $e->getMessage(),
                'line'    => $e->getLine(),
                'file'    => $e->getFile(),
            ]);

            return HttpStatus::serverError("Error updating profile.");
        }
    }

    /**
     * Skip BusinessUser onboarding and activate account
     */
    public function BusinessUserSkip(Request $request, $userId)
    {
        try {
            $user = BusinessUser::where('user_id', $userId)->first();
            if (!$user) {
                return HttpStatus::notFound('User account not found.');
            }

            if (empty($user->status) || $user->status === 'pending') {
                $user->status = 'active';
                $user->save();
            }

            return HttpStatus::success('User status updated successfully.', [
                'user_id' => $user->user_id,
                'status' => $user->status,
                'updated_at' => $user->updated_at->toDateTimeString(),
            ]);
        } catch (Exception $e) {
            Log::error('Activate BusinessUser Status Error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return HttpStatus::serverError('Error updating user status.');
        }
    }

    /**
     * Get business user details by ID.
     */
    public function getUserDetails(Request $request, $userId)
    {
        try {
            $authUser = $request->user();

            if (!$authUser) {
                return HttpStatus::unauthorized("Unauthorized user.");
            }

            if ($authUser->user_id !== $userId) {
                return HttpStatus::unauthorized("Access denied.");
            }

            $businessUser = BusinessUser::find($userId);

            if (!$businessUser) {
                return HttpStatus::notFound('User not found.');
            }

            return HttpStatus::success(
                'User details retrieved successfully.',
                ['user' => $businessUser]
            );
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * Verify and Store GST Details
     */
    public function verifyAndStoreGst(Request $request)
    {
        try {
            $authUser = $request->user();
            if (!$authUser) return HttpStatus::unauthorized("Unauthorized user.");

            $userId = $authUser->user_id;

            $gstin = strtoupper(trim($request->gstin));

            $validation = BusinessUserValidation::validateOnboard($request);
            if ($validation !== true) return HttpStatus::badRequest($validation);

            $todayAttempts = GstDetails::where('user_id', $userId)
                ->whereDate('created_at', today())
                ->count();

            if ($todayAttempts >= 20) {
                return HttpStatus::badRequest("Maximum 3 GST verification attempts allowed per day.");
            }

            $gstDetails = GstHelper::fetchGst($userId, $gstin);

            if ($gstDetails->gst_status !== 'Active') {
                return HttpStatus::badRequest("GSTIN is not active. Status: " . ($gstDetails->gst_status ?? 'Unknown'));
            }

            return HttpStatus::created("GST verified successfully.", [
                'gst' => $gstDetails->toSimpleArray()
            ]);
        } catch (Exception $e) {
            Log::channel('gst_callbacks')->error('GST verification failed', [
                'user_id' => $authUser->user_id ?? null,
                'gstin' => $request->gstin ?? null,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return HttpStatus::serverError("GST verification failed. Please try again or contact support.");
        }
    }

    /**
     * Create Business Profile from verified GST data
     */
    public function createBusinessProfile(Request $request)
    {
        try {
            $authUser = $request->user();
            if (!$authUser) {
                return HttpStatus::unauthorized("Unauthorized user.");
            }

            $validation = BusinessUserValidation::Businessprofile($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            $gstin = trim($request->gstin);

            $gstData = GstDetails::where('gstin', $gstin)->first();
            if (!$gstData) {
                return HttpStatus::notFound("GST data not found for GSTIN: {$gstin}");
            }

            if ($gstData->user_id !== $authUser->user_id) {
                return HttpStatus::forbidden("This GSTIN does not belong to the authenticated user.");
            }

            if (strtolower($gstData->gst_status) !== 'active') {
                return HttpStatus::badRequest("GSTIN verification is not active. Cannot create business profile.");
            }

            //  FIXED COLUMN NAME
            $alreadyVerified = BusinessProfile::where('gstin', $gstin)
                ->where('verified', true)
                ->where('user_id', '!=', $authUser->user_id)
                ->exists();

            if ($alreadyVerified) {
                return HttpStatus::badRequest("This GSTIN is already verified and linked to another user.");
            }

            $profile = BusinessProfile::create([
                'user_id'            => $authUser->user_id,
                'gstin'              => $gstData->gstin,
                'business_name'      => $gstData->legal_name,
                'trade_name'         => $gstData->trade_name,
                'primary_address'    => $request->primary_address ?? [],
                'primary_email'      => $request->email,
                'bank_linked_mobile' => $request->mobile,
                'onboarded_as'       => $gstData->constitution_type,
                'sector'             => $gstData->activity_codes_json ?? [],
                'profile_status'     => 'active',
                'verified'           => false,
            ]);

            return HttpStatus::created("Business profile created successfully.", [
                'business_profile_id' => $profile->business_id,
                'user_id'             => $profile->user_id,
            ]);
        } catch (\Throwable $e) {
            Log::error("Business Profile Creation Failed", [
                'user_id' => $request->user()->user_id ?? null,
                'error'   => $e->getMessage(),
                'trace'   => $e->getTraceAsString(),
            ]);

            return HttpStatus::serverError("Something went wrong while creating business profile.");
        }
    }

    /**
     * Get Business Profile by Business ID
     */
    public function getBusinessProfile(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $business->business_logo_url = $business->business_logo ? asset('storage/' . $business->business_logo) : null;

            return HttpStatus::success(
                'Business profile fetched successfully.',
                [
                    'profile' => $business,
                ]
            );
        } catch (\Throwable $e) {
            Log::error('Failed to fetch business profile', [
                'error' => $e->getMessage(),
            ]);

            return HttpStatus::serverError('Failed to fetch business profile.');
        }
    }

    public function BusinessProfileGetall(Request $request)
    {
        try {
            $authUser = $request->user();
            if (!$authUser) {
                return HttpStatus::unauthorized('Unauthorized user.');
            }

            $businessProfiles = BusinessProfile::where('user_id', $authUser->user_id)
                ->get();

            if ($businessProfiles->isEmpty()) {
                return HttpStatus::notFound('Business profile not found.');
            }

            // Add logo URL to each profile
            foreach ($businessProfiles as $profile) {
                $profile->business_logo_url = $profile->business_logo
                    ? asset('storage/' . $profile->business_logo)
                    : null;
            }

            return HttpStatus::success(
                'Business profiles fetched successfully.',
                [
                    'profiles' => $businessProfiles,
                ]
            );
        } catch (\Throwable $e) {
            Log::error('Failed to fetch business profile', [
                'error' => $e->getMessage(),
            ]);

            return HttpStatus::serverError('Failed to fetch business profile.');
        }
    }

    /**
     * Update Industry Type and Business Logo in Business Profile
     */
    public function industryBusinessProfile(Request $request, $businessId)
    {
        try {
            // Auth check
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Validate request
            $validation = BusinessUserValidation::industryProfile($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            // Check latest bank verification
            $verification = BankAccountVerification::where('business_id', $business->business_id)->latest()->first();

            if ($verification && $verification->verification_status === 'failed') {
                return HttpStatus::badRequest(
                    "Cannot update. Bank verification failed.",
                    ['business_id' => $business->business_id]
                );
            }

            $dataToUpdate = [];

            // Handle business logo
            if ($request->hasFile('business_logo')) {

                // Delete old logo if exists
                if ($business->business_logo && Storage::disk('public')->exists($business->business_logo)) {
                    Storage::disk('public')->delete($business->business_logo);
                }

                $file     = $request->file('business_logo');
                $fileName = time() . '_' . $file->getClientOriginalName();

                $path = $file->storeAs(
                    "business_logo/{$business->business_id}",
                    $fileName,
                    'public'
                );

                $dataToUpdate['business_logo'] = $path;
            }

            // Handle industries
            $industries = $request->input('industry_type');

            if (is_string($industries)) {
                $industries = array_map('trim', explode(',', $industries));
            } elseif (!is_array($industries)) {
                $industries = [];
            }

            $industries = array_values(array_unique(array_filter($industries)));

            if (empty($industries)) {
                return HttpStatus::badRequest("Industry type must contain at least one value.");
            }

            $dataToUpdate['industry_type'] = $industries;

            // Update business
            $business->update($dataToUpdate);
            $business->refresh();

            return HttpStatus::success(
                "Business profile logo & industry updated successfully.",
                [
                    'business_id'   => $business->business_id,
                    'business_logo' => $business->business_logo ? asset('storage/' . $business->business_logo) : null,
                    'industry_type' => $business->industry_type,
                ]
            );
        } catch (\Throwable $e) {
            return HttpStatus::serverError("Server Error: " . $e->getMessage());
        }
    }

    /**
     * Update Two-Factor Authentication (2FA) Status
     */
    public function updateTwoFactorStatus(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Validate request
            $validation = BusinessUserValidation::updateTwoFactor($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            // Ensure business is verified
            if ($business->verified !== true) {
                return HttpStatus::badRequest("Business profile must be verified before enabling 2FA.");
            }

            // Get associated user
            $user = $business->user;
            if (!$user) {
                return HttpStatus::badRequest("User not found for this business profile.");
            }

            // Enable or disable 2FA
            if ($request->boolean('is_enabled_2fa')) {
                // Enabling 2FA requires pin_hash
                if (empty($request->pin_hash)) {
                    return HttpStatus::badRequest("PIN is required when enabling 2FA.");
                }

                $user->setTwoFactorStatus(BusinessUser::TWO_FA_ENABLED);
                $user->pin_hash = Hash::make($request->pin_hash);
            } else {
                // Disabling 2FA
                $user->setTwoFactorStatus(BusinessUser::TWO_FA_DISABLED);
                $user->pin_hash = null;
            }

            $user->save();

            return HttpStatus::success(
                $user->isTwoFactorEnabled() ? "2FA enabled successfully." : "2FA disabled successfully."
            );
        } catch (Exception $e) {
            Log::error('Update 2FA Error', [
                'business_id' => $request->business_id ?? null,
                'error'       => $e->getMessage(),
                'line'        => $e->getLine(),
            ]);

            return HttpStatus::serverError("Server error: " . $e->getMessage());
        }
    }
}
