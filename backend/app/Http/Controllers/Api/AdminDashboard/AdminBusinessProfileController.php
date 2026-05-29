<?php

namespace App\Http\Controllers\Api\AdminDashboard;

use App\Http\Controllers\Controller;
use App\Models\BusinessProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use App\Helpers\Response\HttpStatus;
use App\Models\GstDetails;
use App\Models\BusinessUser;
use App\Helpers\Validation\BusinessUserValidation;

class AdminBusinessProfileController extends Controller
{
   /**
     * Search Business Users
     */
    public function searchBusinessUsers(Request $request)
    {
        try {

            $authUser = $request->user();

            if (!$authUser) {

                return HttpStatus::unauthorized(
                    'Unauthorized user.'
                );
            }

            if ($authUser->user_role !== 'super_admin') {

                return HttpStatus::forbidden(
                    'You are not allowed to view business users.'
                );
            }

            $search = trim($request->search);

            $query = BusinessUser::query();

            // ===================================
            // SEARCH
            // ===================================

            if (!empty($search)) {

                $query->where(function ($q) use ($search) {

                    $q->where('name', 'LIKE', "%{$search}%")

                        ->orWhere(
                            'user_name',
                            'LIKE',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'email',
                            'LIKE',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'mobile',
                            'LIKE',
                            "%{$search}%"
                        );
                });
            }

            // ===================================
            // ONLY REQUIRED FIELDS
            // ===================================

            $users = $query->select([
                    'user_id',
                    'name',
                    'user_name',
                    'mobile',
                    'email',
                    'status'
                ])
                ->latest()
                ->limit(20)
                ->get();

            return HttpStatus::success(
                'Business users fetched successfully.',
                [
                    'users' => $users
                ]
            );

        } catch (\Throwable $e) {

            Log::error('Business User Search Error', [

                'message' => $e->getMessage(),

                'line' => $e->getLine()
            ]);

            return response()->json([

                'status' => false,

                'message' => 'Server error',

                'error' => $e->getMessage(),

                'line' => $e->getLine()

            ]);
        }
    }
    /**
     * Add / Update Business Profile
     */
    public function storeOrUpdate(Request $request)
    {
        DB::beginTransaction();

        try {

            $authUser = $request->user();

            if (!$authUser) {
                return HttpStatus::unauthorized('Unauthorized user.');
            }

            if ($authUser->user_role !== 'super_admin') {
                return HttpStatus::forbidden(
                    'You are not allowed to manage business profiles.'
                );
            }
            // Pass $userId to validation
            
            $userId = $request->user_id;
            $validation = BusinessUserValidation::AdminBusinessprofile($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            $gstin = trim($request->gstin);

            $gstData = GstDetails::where('gstin', $gstin)->first();
            
            if (!$gstData) {
                return HttpStatus::notFound("GST data not found for GSTIN: {$gstin}");
            }

            if ($gstData->user_id !== $userId) {
                return HttpStatus::forbidden("This GSTIN does not belong to the authenticated user.");
            }

            if (strtolower($gstData->gst_status) !== 'active') {
                return HttpStatus::badRequest("GSTIN verification is not active. Cannot create business profile.");
            }

            //  FIXED COLUMN NAME
            $alreadyVerified = BusinessProfile::where('gstin', $gstin)
                ->where('verified', true)
                ->where('user_id', '!=', $userId)
                ->exists();

            if ($alreadyVerified) {
                return HttpStatus::badRequest("This GSTIN is already verified and linked to another user.");
            }

            // ===================================
            // UPDATE
            // ===================================

            if ($request->filled('business_id')) {

                $businessProfile = BusinessProfile::where(
                    'business_id',
                    $request->business_id
                )->first();

                if (!$businessProfile) {

                    return HttpStatus::notFound(
                        'Business profile not found.'
                    );
                }
            } else {
                // ===================================
                // CREATE
                // ===================================

                $businessProfile = new BusinessProfile();
            }

            // ===================================
            // FILE UPLOADS
            // ===================================

            // Create business-wise folder
            $businessFolder = $businessProfile->business_id
                ? $businessProfile->business_id
                : time();

            // BUSINESS LOGO
            if ($request->hasFile('business_logo')) {

                $businessProfile->business_logo = $this->uploadFile(
                    $request->file('business_logo'),
                    'business_logo',
                    $businessProfile->business_logo
                );
            }

            // GST PROOF
            if ($request->hasFile('gst_proof')) {

                $businessProfile->gst_proof = $this->uploadFile(
                    $request->file('gst_proof'),
                    'gst_proof',
                    $businessProfile->gst_proof
                );
            }

            // ACCOUNT PROOF
            if ($request->hasFile('account_proof')) {

                $businessProfile->account_proof = $this->uploadFile(

                    $request->file('account_proof'),
                    'account_proof',
                    $businessProfile->account_proof
                );
            }

            // ===================================
            // SAVE DATA
            // ===================================  
            // Only for CREATE
                if (!$request->filled('business_id')) {

                    $businessProfile->user_id = $request->user_id;
                }
            

            $businessProfile->business_name = $gstData->legal_name;

            $businessProfile->trade_name = $gstData->trade_name;

            $businessProfile->gstin = $request->gstin;
            $businessProfile->primary_email = $request->email;
            $businessProfile->bank_linked_mobile = $request->mobile;
            $businessProfile->verified = $request->verified ?? 0;
            $businessProfile->save();

            // ===================================
            // FILE URLS
            // ===================================

            $businessProfile->business_logo_url =
                $businessProfile->business_logo
                ? asset('storage/' . $businessProfile->business_logo)
                : null;

            $businessProfile->gst_proof_url =
                $businessProfile->gst_proof
                ? asset('storage/' . $businessProfile->gst_proof)
                : null;

            $businessProfile->account_proof_url =
                $businessProfile->account_proof
                ? asset('storage/' . $businessProfile->account_proof)
                : null;
            DB::commit();
            return HttpStatus::success(

                $request->filled('business_id')
                    ? 'Business profile updated successfully.'
                    : 'Business profile created successfully.',

                [
                    'profile' => $businessProfile
                ]
            );

        } catch (\Throwable $e) {
            DB::rollBack();

            Log::error('Business Profile Save Error', [

                'message' => $e->getMessage(),

                'line' => $e->getLine()

            ]);

            return response()->json([

                'status' => false,

                'message' => 'Server error',

                'error' => $e->getMessage(),

                'line' => $e->getLine()

            ]);
        }
    }

    /**
     * List / View / Verify Business Profile
     */
    public function listOrShow(Request $request, $business_id = null)
    {
        DB::beginTransaction();

        try {

            $authUser = $request->user();

            if (!$authUser) {

                return HttpStatus::unauthorized(
                    'Unauthorized user.'
                );
            }

            if ($authUser->user_role !== 'super_admin') {

                return HttpStatus::forbidden(
                    'You are not allowed to manage business profiles.'
                );
            }

            // ===================================
            // VERIFY / REJECT PROFILE
            // ===================================

            if (
                $request->isMethod('post')
                && $business_id
            ) {

                $validator = Validator::make(
                    $request->all(),
                    [

                        'verified' =>
                            'required|in:0,1',

                        'remarks' =>
                            'nullable|string|max:1000',
                    ]
                );

                if ($validator->fails()) {

                    DB::rollBack();

                    return HttpStatus::badRequest(
                        $validator->errors()->first()
                    );
                }

                $profile = BusinessProfile::where(
                    'business_id',
                    $business_id
                )->first();

                if (!$profile) {

                    DB::rollBack();

                    return HttpStatus::notFound(
                        'Business profile not found.'
                    );
                }

                // Update verification status
                $profile->verified =
                    $request->verified;

                // Update remarks
                $profile->remarks =
                    $request->remarks;

                // Update profile status
                $profile->profile_status =
                    $request->verified
                    ? 'active'
                    : 'inactive';

                $profile->save();

                // File URLs
                $profile->business_logo_url =
                    $profile->business_logo
                    ? asset('storage/' . $profile->business_logo)
                    : null;

                $profile->gst_proof_url =
                    $profile->gst_proof
                    ? asset('storage/' . $profile->gst_proof)
                    : null;

                $profile->account_proof_url =
                    $profile->account_proof
                    ? asset('storage/' . $profile->account_proof)
                    : null;

                DB::commit();

                return HttpStatus::success(

                    $request->verified
                        ? 'Business profile verified successfully.'
                        : 'Business profile rejected successfully.',

                    [
                        'profile' => $profile
                    ]
                );
            }

            // ===================================
            // SINGLE RECORD VIEW
            // ===================================

            if ($business_id) {

                $profile = BusinessProfile::where(
                    'business_id',
                    $business_id
                )->first();

                if (!$profile) {

                    DB::rollBack();

                    return HttpStatus::notFound(
                        'Business profile not found.'
                    );
                }

                // File URLs
                $profile->business_logo_url =
                    $profile->business_logo
                    ? asset('storage/' . $profile->business_logo)
                    : null;

                $profile->gst_proof_url =
                    $profile->gst_proof
                    ? asset('storage/' . $profile->gst_proof)
                    : null;

                $profile->account_proof_url =
                    $profile->account_proof
                    ? asset('storage/' . $profile->account_proof)
                    : null;

                DB::commit();

                return HttpStatus::success(
                    'Business profile fetched successfully.',
                    [
                        'profile' => $profile
                    ]
                );
            }

            // ===================================
            // LIST
            // ===================================

            $query = BusinessProfile::query();

            // ===================================
            // SEARCH
            // ===================================

            if ($request->filled('search')) {

                $search = trim($request->search);

                $query->where(function ($q) use ($search) {

                    $q->where(
                        'business_name',
                        'LIKE',
                        '%' . $search . '%'
                    )

                    ->orWhere(
                        'trade_name',
                        'LIKE',
                        '%' . $search . '%'
                    )

                    ->orWhere(
                        'gstin',
                        'LIKE',
                        '%' . $search . '%'
                    )

                    ->orWhere(
                        'primary_email',
                        'LIKE',
                        '%' . $search . '%'
                    )

                    ->orWhereRaw(
                        'CAST(bank_linked_mobile AS CHAR) LIKE ?',
                        ["%{$search}%"]
                    );
                });
            }

            // ===================================
            // VERIFIED FILTER
            // ===================================

            if ($request->has('verified')) {

                $query->where(
                    'verified',
                    $request->verified
                );
            }

            $query->latest();

            // ===================================
            // PAGINATION
            // ===================================

            if ($request->filled('per_page')) {

                $profiles = $query->paginate(
                    $request->per_page
                );

                $profiles->getCollection()->transform(
                    function ($profile) {

                        $profile->business_logo_url =
                            $profile->business_logo
                            ? asset(
                                'storage/' .
                                $profile->business_logo
                            )
                            : null;

                        $profile->gst_proof_url =
                            $profile->gst_proof
                            ? asset(
                                'storage/' .
                                $profile->gst_proof
                            )
                            : null;

                        $profile->account_proof_url =
                            $profile->account_proof
                            ? asset(
                                'storage/' .
                                $profile->account_proof
                            )
                            : null;

                        return $profile;
                    }
                );

            } else {

                $profiles = $query->get()->map(
                    function ($profile) {

                        $profile->business_logo_url =
                            $profile->business_logo
                            ? asset(
                                'storage/' .
                                $profile->business_logo
                            )
                            : null;

                        $profile->gst_proof_url =
                            $profile->gst_proof
                            ? asset(
                                'storage/' .
                                $profile->gst_proof
                            )
                            : null;

                        $profile->account_proof_url =
                            $profile->account_proof
                            ? asset(
                                'storage/' .
                                $profile->account_proof
                            )
                            : null;

                        return $profile;
                    }
                );
            }

            DB::commit();

            return HttpStatus::success(
                'Business profiles fetched successfully.',
                [
                    'profiles' => $profiles
                ]
            );

        } catch (\Throwable $e) {

            DB::rollBack();

            Log::error('Business Profile Error', [

                'message' => $e->getMessage(),

                'line' => $e->getLine()
            ]);

            return response()->json([

                'status' => false,

                'message' => 'Server error',

                'error' => $e->getMessage(),

                'line' => $e->getLine()

            ]);
        }
    }

    /**
     * Delete Business Profile
     */
    public function destroy(Request $request, $business_id)
    {
        try {

            $authUser = $request->user();

            if (!$authUser) {
                return HttpStatus::unauthorized('Unauthorized user.');
            }

            if ($authUser->user_role !== 'super_admin') {
                return HttpStatus::forbidden('You are not allowed to delete business profiles.');
            }

            $businessProfile = BusinessProfile::where(
                'business_id',
                $business_id
            )->first();

            if (!$businessProfile) {
                return HttpStatus::notFound('Business profile not found.');
            }

            // Delete logo
            if (
                !empty($businessProfile->business_logo)
                && Storage::disk('public')->exists($businessProfile->business_logo)
            ) {
                Storage::disk('public')->delete($businessProfile->business_logo);
            }

            $businessProfile->delete();

            return HttpStatus::success(
                'Business profile deleted successfully.'
            );

        } catch (\Throwable $e) {

            Log::error('Business Profile Delete Error', [
                'message' => $e->getMessage(),
                'line' => $e->getLine()
            ]);

            return HttpStatus::serverError('Something went wrong.');
        }
    }
    private function uploadFile($file, $folder, $oldFile = null)
        {
            // Delete old file
            if (
                $oldFile &&
                Storage::disk('public')->exists($oldFile)
            ) {
                Storage::disk('public')->delete($oldFile);
            }

            // Clean filename
            $filename = time() . '_' .
                preg_replace(
                    '/[^A-Za-z0-9\-.]/',
                    '_',
                    $file->getClientOriginalName()
                );

            return $file->storeAs(
                $folder,
                $filename,
                'public'
            );
        }
}