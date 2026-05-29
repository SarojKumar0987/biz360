<?php

namespace App\Http\Controllers\Api\AdminDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Models\Program;
use App\Models\AdminUser;
use App\Services\ProgramService;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Exception;

class ProgramController extends Controller
{
    protected ProgramService $programService;

    /**
     * Dependency Injection: Inject the service instead of using static methods.
     */
    public function __construct(ProgramService $programService)
    {
        $this->programService = $programService;
    }

    /**
     * Security Helper: Verifies the authenticated user exists in the AdminUser table.
     */
    private function isAdmin($user): bool
    {
        return $user && AdminUser::where('admin_id', $user->admin_id)->exists();
    }

    /*
    |--------------------------------------------------------------------------
    | 1. PROGRAM CORE CRUD
    |--------------------------------------------------------------------------
    */

    public function index(Request $request, $program_id = null)
    {
        try {
            if (!$this->isAdmin($request->user())) {
                return HttpStatus::unauthorized('Unauthorized access.');
            }

            return $this->programService->allProgramSearchCommon($request, $program_id);
        } catch (Exception $e) {
            Log::error('Admin Program Index Error: ' . $e->getMessage());
            return HttpStatus::serverError('An unexpected error occurred while fetching programs.');
        }
    }

    public function create(Request $request)
    {
        try {
            $authUser = $request->user();
            if (!$this->isAdmin($authUser)) {
                return HttpStatus::unauthorized('Unauthorized access.');
            }

            return $this->programService->AdminCreateProgram($request, $authUser);
        } catch (Exception $e) {
            Log::error('Admin Create Program Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to create the program.');
        }
    }

    public function update(Request $request, $program_id)
    {
        try {
            if (!$this->isAdmin($request->user())) {
                return HttpStatus::unauthorized('Unauthorized access.');
            }

            $program = Program::find($program_id);
            if (!$program) {
                return HttpStatus::notFound('Program not found.');
            }

            return $this->programService->AdminUpdateProgram($request, $program_id, true);
        } catch (Exception $e) {
            Log::error('Admin Update Program Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to update the program.');
        }
    }

    public function destroy(Request $request, $program_id)
    {
        try {
            if (!$this->isAdmin($request->user())) {
                return HttpStatus::forbidden('Access denied.');
            }

            return $this->programService->deleteProgramAdmin($program_id);
        } catch (Exception $e) {
            Log::error('Admin Delete Program Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to delete the program.');
        }
    }

    /*
    |--------------------------------------------------------------------------
    | 2. SCHEMES & CAMPAIGNS MANAGEMENT
    |--------------------------------------------------------------------------
    */

    public function listSchemes(Request $request, $program_id = null)
    {
        try {
            if ($program_id) {
                $request->merge(['program_id' => $program_id]);
            }
            return $this->programService->schemeSearchCommon($request);
        } catch (Exception $e) {
            Log::error('Admin List Schemes Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch schemes.');
        }
    }

    public function createProgramSchemes(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'program_id' => 'required|exists:programs,program_id'
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            return $this->programService->createSchemeAdmin($request);
        } catch (Exception $e) {
            Log::error('Admin Create Scheme Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to create scheme.');
        }
    }

    public function deleteScheme(Request $request, $scheme_id)
    {
        try {
            if (!$this->isAdmin($request->user())) {
                return HttpStatus::forbidden('Access denied.');
            }
            return $this->programService->deleteSchemeAdmin($scheme_id);
        } catch (Exception $e) {
            Log::error('Admin Delete Scheme Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to delete scheme.');
        }
    }

    public function listCampaigns(Request $request, $program_id = null)
    {
        try {
            if ($program_id) {
                $request->merge(['program_id' => $program_id]);
            }
            return $this->programService->campaignSearchCommon($request);
        } catch (Exception $e) {
            Log::error('Admin List Campaigns Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch campaigns.');
        }
    }

    public function createCampaignUpdate(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'program_id' => 'required|exists:programs,program_id'
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            return $this->programService->createCampaignAdmin($request);
        } catch (Exception $e) {
            Log::error('Admin Create Campaign Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to create campaign.');
        }
    }

    public function deleteCampaign(Request $request, $campaign_id)
    {
        try {
            if (!$this->isAdmin($request->user())) {
                return HttpStatus::forbidden('Access denied.');
            }
            return $this->programService->deleteCampaignAdmin($campaign_id);
        } catch (Exception $e) {
            Log::error('Admin Delete Campaign Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to delete campaign.');
        }
    }

    /*
    |--------------------------------------------------------------------------
    | 3. MEMBERSHIP & COMPLIANCE
    |--------------------------------------------------------------------------
    */

    public function programMembershipList(Request $request, $id = null)
    {
        try {
            if (!$this->isAdmin($request->user())) {
                return HttpStatus::forbidden('Unauthorized access.');
            }
            return $this->programService->joined_program_common($request, $id, true);
        } catch (Exception $e) {
            Log::error('Admin Membership List Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch membership list.');
        }
    }

    public function approveMembership(Request $request)
    {
        try {
            $authUser = $request->user();

            $validator = Validator::make($request->all(), [
                'membership_id' => 'required|uuid',
                'admin_id'      => 'required|uuid'
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            if (empty($authUser->admin_id) || $request->admin_id !== $authUser->admin_id) {
                return HttpStatus::forbidden('Unauthorized: Admin ID mismatch.');
            }

            return $this->programService->approveMembershipAdmin($request->membership_id, 'Admin');
        } catch (Exception $e) {
            Log::error('Admin Approve Membership Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to approve membership.');
        }
    }

    public function rejectMembership(Request $request)
    {
        try {
            $authUser = $request->user();

            $validator = Validator::make($request->all(), [
                'membership_id'    => 'required|uuid',
                'admin_id'         => 'required|uuid',
                'rejection_reason' => 'required|string|max:255'
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            if (!$this->isAdmin($authUser) || $request->admin_id !== $authUser->admin_id) {
                return HttpStatus::unauthorized('Unauthorized access.');
            }

            return $this->programService->rejectMembershipAdmin($request, $request->membership_id, 'Admin');
        } catch (Exception $e) {
            Log::error('Admin Reject Membership Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to reject membership.');
        }
    }

    public function revokeMembership(Request $request)
    {
        try {
            $authUser = $request->user();

            $validator = Validator::make($request->all(), [
                'admin_id' => 'required|uuid'
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            if (!$this->isAdmin($authUser) || $request->admin_id !== $authUser->admin_id) {
                return HttpStatus::unauthorized('Unauthorized access.');
            }

            return $this->programService->handleRevocationService($request, $authUser, 'ADMIN');
        } catch (Exception $e) {
            Log::error('Admin Revoke Membership Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to revoke membership.');
        }
    }

    /*
    |--------------------------------------------------------------------------
    | 4. INVITATIONS & HELPERS
    |--------------------------------------------------------------------------
    */

    public function inviteProgram(Request $request)
    {
        try {
            $authUser = $request->user();
            if (!$this->isAdmin($authUser)) {
                return HttpStatus::unauthorized('Unauthorized access.');
            }

            $validator = Validator::make($request->all(), [
                'program_id' => 'required|exists:programs,program_id',
                'email'      => 'required_without:phone|email',
                'phone'      => 'required_without:email|string'
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            return $this->programService->createProgramInvite($request, $authUser->admin_id, 'Admin');
        } catch (Exception $e) {
            Log::error('Admin Invite Program Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to send invitation.');
        }
    }

    public function inviteList(Request $request, $program_id = null)
    {
        try {
            if (!$this->isAdmin($request->user())) {
                return HttpStatus::unauthorized('Unauthorized access.');
            }
            return $this->programService->ProgramInviteListCommon($request, $program_id);
        } catch (Exception $e) {
            Log::error('Admin Invite List Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch invite list.');
        }
    }

    public function getBusinessProfiles(Request $request, $business_id = null)
    {
        try {
            if (!$this->isAdmin($request->user())) {
                return HttpStatus::unauthorized('Unauthorized access.');
            }
            return $this->programService->businessProfileCommon($request, $business_id);
        } catch (Exception $e) {
            Log::error('Admin Get Business Profiles Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch business profiles.');
        }
    }
}
