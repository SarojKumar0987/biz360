<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Models\{BusinessProfile, Program, ProgramMemberships};
use App\Services\ProgramService;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Exception;

/**
 * Controller for managing business-level program interactions.
 * Segregates logic for Anchors (owners) and Members (participants).
 */
class ProgramUser extends Controller
{
    protected ProgramService $programService;

    public function __construct(ProgramService $programService)
    {
        $this->programService = $programService;
    }

    /**
     * Security Helper: Ensures the user owns the business profile they are acting on.
     */
    private function verifyOwnership($businessId, $userId): bool
    {
        if (!$businessId || !$userId) return false;

        return BusinessProfile::where('business_id', $businessId)
            ->where('user_id', $userId)
            ->exists();
    }

    /*
    |--------------------------------------------------------------------------
    | ANCHOR DASHBOARD (Managed Programs)
    |--------------------------------------------------------------------------
    */

    public function checkBusinessAnchorStatus(Request $request, $business_id)
    {
        try {
            if (!$this->verifyOwnership($business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access to this business profile.');
            }

            $anchorPrograms = Program::where('anchor_id', $business_id)
                ->orderBy('created_at', 'desc')
                ->get();

            $list = $anchorPrograms->map(fn($p) => [
                'program_id'           => $p->program_id,
                'program_name'         => $p->program_name,
                'program_code'         => $p->program_code,
                'program_status'       => $p->program_status,
                'program_logo_url'     => $p->program_logo ? asset('storage/' . $p->program_logo) : null,
                'current_member_count' => $p->current_member_count,
                'is_financing_enabled' => (bool)$p->is_financing_enabled,
                'created_at'           => $p->created_at,
            ]);

            return HttpStatus::success('Anchor programs fetched successfully.', [
                'business_id'   => $business_id,
                'is_anchor'     => $list->isNotEmpty(),
                'program_count' => $list->count(),
                'list'          => $list
            ]);
        } catch (Exception $e) {
            Log::error('Check Anchor Status Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch anchor status.');
        }
    }

    public function updateProgram(Request $request, $program_id)
    {
        try {
            $validator = Validator::make($request->all(), [
                'business_id' => 'required|uuid'
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            // CRITICAL FIX: Verify the user actually owns the business_id they sent
            if (!$this->verifyOwnership($request->business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access to this business profile.');
            }

            $program = Program::find($program_id);
            if (!$program) return HttpStatus::notFound('Program not found.');

            if ($request->business_id !== $program->anchor_id) {
                return HttpStatus::forbidden('Unauthorized: Business is not the anchor of this program.');
            }

            return $this->programService->AdminUpdateProgram($request, $program_id, false);
        } catch (Exception $e) {
            Log::error('Update Program Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to update the program.');
        }
    }

    /*
    |--------------------------------------------------------------------------
    | MEMBER DIRECTORY & JOIN FLOW
    |--------------------------------------------------------------------------
    */

    public function index(Request $request, $business_id)
    {
        try {
            if (!$this->verifyOwnership($business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access.');
            }
            return $this->programService->allProgramSearchCommon($request, null, $business_id);
        } catch (Exception $e) {
            Log::error('Program User Index Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to load programs.');
        }
    }

    public function joinProgram(Request $request)
    {
        try {
            // Re-written to use standard Validator for consistent error reporting
            $validator = Validator::make($request->all(), [
                'program_id'  => 'required|exists:programs,program_id',
                'business_id' => 'required|exists:business_profiles,business_id',
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            if (!$this->verifyOwnership($request->business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access to this business profile.');
            }

            return $this->programService->programJoinUser($request, $request->user()->user_id);
        } catch (Exception $e) {
            Log::error('Join Program Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to submit join request.');
        }
    }

    public function programjoinBusinessDetails(Request $request, $id)
    {
        try {
            if (!$this->verifyOwnership($id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access.');
            }
            return $this->programService->joined_program_common($request, $id, false, $request->query('program_id'));
        } catch (Exception $e) {
            Log::error('Join Details Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch membership details.');
        }
    }

    /*
    |--------------------------------------------------------------------------
    | ANCHOR-SIDE MEMBER MANAGEMENT
    |--------------------------------------------------------------------------
    */

    public function approveMembership(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'membership_id' => 'required|uuid',
                'business_id'   => 'required|uuid'
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            if (!$this->verifyOwnership($request->business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access to this business profile.');
            }

            $membership = ProgramMemberships::with('program')->find($request->membership_id);

            if (!$membership || $membership->program->anchor_id !== $request->business_id) {
                return HttpStatus::forbidden('Unauthorized: Business is not the anchor.');
            }

            return $this->programService->approveMembershipAdmin($request->membership_id, 'Anchor');
        } catch (Exception $e) {
            Log::error('Anchor Approve Membership Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to approve membership.');
        }
    }

    public function rejectMembership(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'membership_id'    => 'required|uuid',
                'business_id'      => 'required|uuid',
                'rejection_reason' => 'required|string|max:255'
            ]);

            if ($validator->fails()) {
                return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));
            }

            if (!$this->verifyOwnership($request->business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access to this business profile.');
            }

            $membership = ProgramMemberships::with('program')->find($request->membership_id);
            if (!$membership || $membership->program->anchor_id !== $request->business_id) {
                return HttpStatus::forbidden('Unauthorized rejection attempt.');
            }

            return $this->programService->rejectMembershipAdmin($request, $request->membership_id, 'Anchor');
        } catch (Exception $e) {
            Log::error('Anchor Reject Membership Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to reject membership.');
        }
    }

    /*
    |--------------------------------------------------------------------------
    | SUB-ENTITIES (Schemes & Campaigns)
    |--------------------------------------------------------------------------
    */

    public function createProgramSchemes(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'program_id'  => 'required|uuid',
                'business_id' => 'required|uuid'
            ]);

            if ($validator->fails()) return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));

            if (!$this->verifyOwnership($request->business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access.');
            }

            if (!Program::where('program_id', $request->program_id)->where('anchor_id', $request->business_id)->exists()) {
                return HttpStatus::forbidden('Access Denied: Business is not the anchor.');
            }
            return $this->programService->createSchemeAdmin($request);
        } catch (Exception $e) {
            Log::error('Anchor Create Scheme Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to create scheme.');
        }
    }

    public function listSchemes(Request $request, $business_id, $program_id = null)
    {
        try {
            if (!$this->verifyOwnership($business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access.');
            }

            $isAnchor = Program::where('program_id', $program_id)->where('anchor_id', $business_id)->exists();
            $request->merge(['program_id' => $program_id, 'is_anchor' => $isAnchor]);

            return $this->programService->schemeSearchCommon($request);
        } catch (Exception $e) {
            Log::error('Anchor List Schemes Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch schemes.');
        }
    }

    public function createCampaignUpdate(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'program_id'  => 'required|uuid',
                'business_id' => 'required|uuid'
            ]);

            if ($validator->fails()) return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));

            if (!$this->verifyOwnership($request->business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access.');
            }

            if (!Program::where('program_id', $request->program_id)->where('anchor_id', $request->business_id)->exists()) {
                return HttpStatus::forbidden('Access Denied: Business is not the anchor.');
            }
            return $this->programService->createCampaignAdmin($request);
        } catch (Exception $e) {
            Log::error('Anchor Create Campaign Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to create campaign.');
        }
    }

    public function listCampaigns(Request $request, $business_id, $program_id = null)
    {
        try {
            if (!$this->verifyOwnership($business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access.');
            }

            $isAnchor = Program::where('program_id', $program_id)->where('anchor_id', $business_id)->exists();
            $request->merge(['program_id' => $program_id, 'is_anchor' => $isAnchor]);

            return $this->programService->campaignSearchCommon($request);
        } catch (Exception $e) {
            Log::error('Anchor List Campaigns Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch campaigns.');
        }
    }

    /*
    |--------------------------------------------------------------------------
    | INVITATION FLOW & VOLUNTARY ACTIONS
    |--------------------------------------------------------------------------
    */

    public function inviteProgram(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'program_id'  => 'required|uuid',
                'business_id' => 'required|uuid',
                'email'       => 'required_without:phone|email',
                'phone'       => 'required_without:email|string'
            ]);

            if ($validator->fails()) return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));

            if (!$this->verifyOwnership($request->business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access.');
            }

            $program = Program::find($request->program_id);
            if (!$program || $program->anchor_id !== $request->business_id) {
                return HttpStatus::forbidden('Unauthorized: Only Anchors can invite.');
            }

            return $this->programService->createProgramInvite($request, $program->anchor_id, 'Anchor');
        } catch (Exception $e) {
            Log::error('Anchor Invite Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to generate invite.');
        }
    }

    public function inviteList(Request $request, $business_id)
    {
        try {
            if (!$this->verifyOwnership($business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access to this business profile.');
            }
            return $this->programService->ProgramInviteListCommon($request, $request->query('program_id'));
        } catch (Exception $e) {
            Log::error('Anchor Invite List Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to fetch invite list.');
        }
    }

    public function leaveProgram(Request $request)
    {
        try {
            // Need business_id to leave context correctly
            $validator = Validator::make($request->all(), [
                'Business_id' => 'required|uuid'
            ]);

            if ($validator->fails()) return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));

            if (!$this->verifyOwnership($request->Business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access.');
            }

            return $this->programService->handleRevocationService($request, $request->user(), 'USER');
        } catch (Exception $e) {
            Log::error('Leave Program Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to leave program.');
        }
    }

    public function acceptInvite(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'invite_id'   => 'required|string',
                'business_id' => 'required|uuid'
            ]);

            if ($validator->fails()) return HttpStatus::badRequest(implode(', ', $validator->errors()->all()));

            if (!$this->verifyOwnership($request->business_id, $request->user()->user_id)) {
                return HttpStatus::forbidden('Unauthorized access.');
            }

            return $this->programService->acceptInviteUser($request, $request->user());
        } catch (Exception $e) {
            Log::error('Accept Invite Error: ' . $e->getMessage());
            return HttpStatus::serverError('Failed to accept invitation.');
        }
    }
}
