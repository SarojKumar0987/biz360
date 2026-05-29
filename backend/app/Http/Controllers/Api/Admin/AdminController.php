<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Models\{
    AdminUser,
    BusinessProfile,
    BankAccountVerification,
};
use Illuminate\Support\Facades\{Hash, Log};
use App\Helpers\Validation\AdminValidator;
use App\Helpers\EmailOtpService;
use Illuminate\Support\Str;
use Exception;

class AdminController extends Controller
{
    // List Admin Users with Search and Pagination
    public function index(Request $request)
    {
        try {
            $authUser = $request->user();

            // Only super_admin can access
            if (!$authUser || $authUser->user_role !== 'super_admin') {
                return HttpStatus::forbidden(
                    'Access denied. Only super admin can view admin users.'
                );
            }

            // Pagination flag (page + perPage both required)
            $usePagination = $request->has('page') && $request->has('perPage');

            // Filters
            $name     = $request->input('name');
            $email    = $request->input('email');
            $phone    = $request->input('phone');
            $userRole = $request->input('user_role');

            $query = AdminUser::query()->where('admin_id', '!=', $authUser->admin_id);

            if (!empty($name)) {
                $query->where('name', 'like', "%{$name}%");
            }

            if (!empty($email)) {
                $query->where('email', 'like', "%{$email}%");
            }

            if (!empty($phone)) {
                $query->where('phone', 'like', "%{$phone}%");
            }

            if (!empty($userRole)) {
                $query->where('user_role', $userRole);
            }

            // Paginated response
            if ($usePagination) {
                $admins = $query->paginate((int) $request->perPage);

                if ($admins->isEmpty()) {
                    return HttpStatus::notFound('No admin users found.');
                }

                return HttpStatus::success(
                    'Admin users fetched successfully.',
                    [
                        'admins' => $admins->items(),
                        'pagination' => [
                            'current_page' => $admins->currentPage(),
                            'last_page'    => $admins->lastPage(),
                            'per_page'     => $admins->perPage(),
                            'total'        => $admins->total(),
                        ],
                    ]
                );
            }

            // Non-paginated response
            $admins = $query->get();

            if ($admins->isEmpty()) {
                return HttpStatus::notFound('No admin users found.');
            }

            return HttpStatus::success(
                'Admin users fetched successfully.',
                [
                    'admins' => $admins,
                ]
            );
        } catch (Exception $e) {
            Log::error('Admin Users fetched', ['message' => $e->getMessage()]);
            return HttpStatus::serverError(
                'Server error: ' . $e->getMessage()
            );
        }
    }

    // Admin Profile Management
    public function getProfile(Request $request, $adminId)
    {
        try {
            $authUser = $request->user();

            if (!$authUser) {
                return HttpStatus::unauthorized('Unauthorized user.');
            }

            $admin = AdminUser::where('admin_id', $adminId)->first();

            if (!$admin) {
                return HttpStatus::notFound('Admin user not found.');
            }

            return HttpStatus::success(
                'Admin user details fetched successfully.',
                $admin->toArray()
            );
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    // Update Two-Factor Authentication (2FA) Status
    public function TwoFactorStatus(Request $request, $adminId)
    {
        try {
            $authUser = $request->user();

            if (!$authUser) {
                return HttpStatus::unauthorized('Unauthorized user.');
            }

            $validation = AdminValidator::TwoFactoradmin($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }

            $adminProfile = AdminUser::where('admin_id', $adminId)->first();

            if (!$adminProfile) {
                return HttpStatus::notFound('Admin profile not found.');
            }

            // Optional self-access check
            if ($authUser->admin_id !== $adminProfile->admin_id) {
                return HttpStatus::forbidden('You are not allowed to update this admin profile.');
            }

            // ENABLE 2FA
            if ($request->boolean('is_enabled_2fa')) {

                if (!$request->pin_hash) {
                    return HttpStatus::badRequest('PIN is required when enabling 2FA.');
                }

                $adminProfile->setTwoFactorStatus(AdminUser::TWO_FA_ENABLED);
                $adminProfile->pin_hash = Hash::make($request->pin_hash);
                $adminProfile->save();

                return HttpStatus::success('2FA enabled successfully.', [
                    'is_enabled_2fa' => $adminProfile->is_enabled_2fa
                ]);
            }

            // DISABLE 2FA
            $adminProfile->setTwoFactorStatus(AdminUser::TWO_FA_DISABLED);
            $adminProfile->pin_hash = null;
            $adminProfile->save();

            return HttpStatus::success('2FA disabled successfully.', [
                'is_enabled_2fa' => $adminProfile->is_enabled_2fa
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    // Update Admin Profile (Excluding user_role)
    public function updateProfile(Request $request, $adminId)
    {
        try {
            $authUser = $request->user();
            if (!$authUser) {
                return HttpStatus::unauthorized("Unauthorized user.");
            }

            $admin = AdminUser::find($adminId);
            if (!$admin) {
                return HttpStatus::notFound("Admin user not found.");
            }

            if (is_null($admin->email_verified_at)) {
                return HttpStatus::unauthorized("Please verify your email first.");
            }

            $allowedFields = [
                'name',
                'phone',
                'password',
                'designation',
                'department',
                'email',
                'is_enabled_2fa',
                'pin_hash',
            ];

            $updateData = $request->only($allowedFields);

            // Handle password hashing
            if (isset($updateData['password'])) {
                $updateData['password'] = bcrypt($updateData['password']);
            }

            // Handle 2FA updates
            if (isset($updateData['is_enabled_2fa'])) {
                $is2fa = $request->boolean('is_enabled_2fa');

                if ($is2fa) {
                    // Enabling 2FA requires pin_hash
                    if (empty($updateData['pin_hash']) || !preg_match('/^\d{6}$/', $updateData['pin_hash'])) {
                        return HttpStatus::badRequest("PIN must be exactly 6 digits when enabling 2FA.");
                    }

                    $updateData['is_enabled_2fa'] = AdminUser::TWO_FA_ENABLED;
                    $updateData['pin_hash'] = Hash::make($updateData['pin_hash']);
                } else {
                    // Disabling 2FA
                    $updateData['is_enabled_2fa'] = AdminUser::TWO_FA_DISABLED;
                    $updateData['pin_hash'] = null;
                }
            }

            if (empty($updateData)) {
                return HttpStatus::badRequest("No valid fields provided.");
            }

            $admin->update($updateData);

            // Build response data
            $responseData = ['admin_id' => $admin->admin_id];
            foreach ($allowedFields as $key) {
                if (in_array($key, ['password', 'pin_hash'])) {
                    if (isset($admin->$key)) {
                        $responseData[$key] = '********';
                    }
                } else if (isset($admin->$key)) {
                    $responseData[$key] = $admin->$key;
                }
            }

            return HttpStatus::success("Admin profile updated successfully.", $responseData);
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * Send email OTP for Adminuser
     */
    public function AdminsendOtp(Request $request, $adminId)
    {
        $admin = AdminUser::find($adminId);

        if (!$admin) {
            return HttpStatus::notFound("Admin user not found.");
        }

        if ($request->filled('email') && $request->email !== $admin->email) {
            $request->validate([
                'email' => 'required|email|unique:' . $admin->getTable() . ',email'
            ]);

            $admin->update([
                'email' => $request->email,
                'email_verified_at' => null
            ]);
        }

        if (!$admin->email) {
            return HttpStatus::unprocessableEntity("Email not found.");
        }

        if ($admin->isEmailVerified()) {
            return HttpStatus::success("Email already verified.", [
                'email' => $admin->email
            ]);
        }

        return EmailOtpService::send($admin->email);
    }

    /**
     * Send email Verify for Adminuser
     */
    public function AdminverifyOtp(Request $request, $adminId)
    {
        $request->validate([
            'otp' => 'required|digits:6'
        ]);

        $admin = AdminUser::find($adminId);
        if (!$admin) {
            return HttpStatus::notFound("Admin user not found.");
        }

        $verified = EmailOtpService::verify($admin->email, $request->otp);
        if ($verified !== true) {
            return $verified;
        }

        $admin->update([
            'email_verified_at' => now()
        ]);

        EmailOtpService::clear($admin->email);

        return HttpStatus::success("Email verified successfully.");
    }


    // Admin User Management
    public function show(Request $request, $adminId)
    {
        try {
            $authUser = $request->user();

            // Only super_admin can view admin details
            if (!$authUser || $authUser->user_role !== 'super_admin') {
                return HttpStatus::forbidden('Access denied. Only super admin can view admin details.');
            }

            // Find admin by ID
            $admin = AdminUser::where('admin_id', $adminId)->first();

            if (!$admin) {
                return HttpStatus::notFound('Admin user not found.');
            }

            return HttpStatus::success(
                'Admin user retrieved successfully.',
                [
                    'admin' => $admin
                ]
            );
        } catch (Exception $e) {
            return HttpStatus::serverError("Server error: " . $e->getMessage());
        }
    }

    // Create Admin User
    public function create(Request $request)
    {
        try {
            $authUser = $request->user();

            if (!$authUser || $authUser->user_role !== 'super_admin') {
                return HttpStatus::forbidden(
                    'Only super admin can create admin users.'
                );
            }

            if ($request->user_role === 'super_admin') {
                return HttpStatus::forbidden(
                    'Cannot create another super admin.'
                );
            }

            $validation = AdminValidator::createAdmin($request);
            if ($validation !== true) {
                return HttpStatus::badRequest($validation);
            }
            $password = Str::random(12);

            // Create admin user
            $admin = AdminUser::create([
                'name'        => $request->name,
                'email'       => $request->email,
                'phone'       => $request->phone,
                'password'    => Hash::make($password),
                'designation' => $request->designation,
                'user_role'   => $request->user_role,
                'department'  => $request->department,
                'status'      => 'active',
            ]);

            return HttpStatus::created('Admin user created successfully.', [
                'admin'              => $admin,
                'temporary_password' => $password,
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError("Server error: " . $e->getMessage());
        }
    }

    // Update Admin User
    public function update(Request $request, $adminId)
    {
        try {
            $authUser = $request->user();

            // Only super_admin can update other admins
            if (!$authUser || $authUser->user_role !== 'super_admin') {
                return HttpStatus::forbidden('Only super admin can update other admin users.');
            }

            $admin = AdminUser::find($adminId);

            if (!$admin) {
                return HttpStatus::notFound('Admin user not found.');
            }
            $oldData = $admin->toArray();
            $admin->update($request->all());

            $newData = $admin->toArray();

            $updatedFields = [];
            foreach ($newData as $key => $value) {
                if (array_key_exists($key, $oldData) && $oldData[$key] !== $value) {
                    $updatedFields[$key] = $value;
                }
            }

            return HttpStatus::success(
                'Admin user updated successfully.',
                [
                    'admin_id' => $admin->admin_id,
                    'updated_fields' => $updatedFields
                ]
            );
        } catch (Exception $e) {
            return HttpStatus::serverError($e);
        }
    }

    // Delete Admin User
    public function destroy(Request $request, $adminId)
    {
        try {
            $admin = $request->user();

            if (!$admin) {
                return HttpStatus::unauthorized('Unauthorized user.');
            }

            if ($admin->user_role !== 'super_admin') {
                return HttpStatus::forbidden('Only super admin can delete admin users.');
            }

            $adminUser = AdminUser::find($adminId);
            if (!$adminUser) {
                return HttpStatus::notFound('Admin user not found.');
            }
            $adminUser->delete();

            return HttpStatus::success(
                'Admin user deleted successfully.',
                ['admin_id' => $adminUser->admin_id]
            );
        } catch (Exception $e) {
            return HttpStatus::serverError('Something went wrong while deleting admin user.');
        }
    }

    // Get Verified Businesses with Filters and Pagination
    public function getVerifiedBusinesses(Request $request)
    {
        try {
            $admin = $request->user();
            if (!$admin || $admin->status !== 'active') {
                return HttpStatus::unauthorized('Admin user not authorized.');
            }

            $usePagination = $request->has('page') && $request->has('perPage');

            $businessName = $request->input('business_name');
            $primaryEmail = $request->input('primary_email');
            $gstin        = $request->input('gstin');

            $query = BusinessProfile::with([
                'user:user_id,name,email,mobile'
            ])
                ->verified()
                ->whereNotNull('industry_type')
                ->orderByDesc('created_at');

            if ($businessName) {
                $query->where('business_name', 'LIKE', "%{$businessName}%");
            }

            if ($primaryEmail) {
                $query->where('primary_email', 'LIKE', "%{$primaryEmail}%");
            }

            if ($gstin) {
                $query->where('gstin', 'LIKE', "%{$gstin}%");
            }

            if ($usePagination) {
                $businesses = $query->paginate((int) $request->perPage);

                // Hide user_id from business & relation
                $businesses->getCollection()->transform(function ($business) {
                    $business->makeHidden(['user_id']);
                    if ($business->user) {
                        $business->user->makeHidden(['user_id']);
                    }
                    return $business;
                });
            } else {
                $businesses = $query->get()->makeHidden(['user_id']);

                $businesses->each(function ($business) {
                    if ($business->user) {
                        $business->user->makeHidden(['user_id']);
                    }
                });
            }

            return HttpStatus::success(
                'Businesses retrieved successfully.',
                $businesses->toArray()
            );
        } catch (Exception $e) {
            return HttpStatus::serverError('Server error while fetching businesses.');
        }
    }


    // Get Business Details by ID
    public function getBusinessById(Request $request, $businessId)
    {
        try {
            $admin = $request->user();
            if (!$admin || $admin->status !== 'active') {
                return HttpStatus::unauthorized('Admin user not authorized');
            }

            $business = BusinessProfile::where('id', $businessId)
                ->whereNotNull('industry_type')
                ->first();

            if (!$business) {
                return HttpStatus::notFound('Business profile not found.');
            }

            // Check and build GST proof path
            $gstFilePath = public_path("gst_proof/{$business->business_id}/" . basename($business->gst_proof));
            $gstProofUrl = (!empty($business->gst_proof) && file_exists($gstFilePath))
                ? asset("gst_proof/{$business->business_id}/" . basename($business->gst_proof))
                : null;

            // Check and build Account proof path
            $accFilePath = public_path("account_proof/{$business->business_id}/" . basename($business->account_proof));
            $accProofUrl = (!empty($business->account_proof) && file_exists($accFilePath))
                ? asset("account_proof/{$business->business_id}/" . basename($business->account_proof))
                : null;

            // Prepare response data
            $data = $business->toArray();
            $data['gst_proof_url'] = $gstProofUrl;
            $data['account_proof_url'] = $accProofUrl;

            return HttpStatus::success('Business retrieved successfully.', $data);
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    // Verify Business Bank Account
    public function adminVerifyBusiness(Request $request, $businessId)
    {
        try {

            $admin = $request->user();
            if (!$admin || $admin->status !== 'active') {
                return HttpStatus::unauthorized('Admin user not authorized');
            }

            $validator = AdminValidator::verifyBusiness($request);

            if ($validator->fails()) {
                return HttpStatus::badRequest('Validation error', $validator->errors()->toArray());
            }

            $status = $request->status;
            $remarks = $request->remarks;

            $business = BusinessProfile::find($businessId);
            if (!$business) {
                return HttpStatus::notFound("Business profile not found.");
            }

            $verification = BankAccountVerification::where('business_id', $business->business_id)
                ->latest()
                ->first();

            if (!$verification) {
                return HttpStatus::badRequest("No bank verification found to update.");
            }

            if ($verification->verification_status !== 'pending') {
                return HttpStatus::badRequest(
                    "Only pending verifications can be updated. Current status: '{$verification->verification_status}'"
                );
            }

            $bankUpdateSuccess = $verification->update([
                'verification_status' => $status,
                'remarks'             => $remarks,
            ]);

            if ($bankUpdateSuccess) {
                if ($status === 'success') {
                    $business->update(['verified' => true]);
                } elseif ($status === 'failed') {
                    $business->update(['verified' => false]);
                }
            }

            return HttpStatus::success("Business verification updated successfully.", [
                'business_id'         => $business->business_id,
                'verification_status' => $verification->verification_status,
                'business_verified'   => $business->verified,
                'remarks'             => $verification->remarks,
            ]);
        } catch (\Throwable $e) {
            return HttpStatus::serverError("Server Error: " . $e->getMessage());
        }
    }
}
