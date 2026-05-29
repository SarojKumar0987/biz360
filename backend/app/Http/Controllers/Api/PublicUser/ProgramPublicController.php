<?php

namespace App\Http\Controllers\Api\PublicUser;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Program;
use App\Services\ProgramService;
use App\Helpers\Response\HttpStatus;
use Illuminate\Support\Facades\Log;
use Exception;

/**
 * Controller for guest-facing program pages (Marketplace & Landing Pages)
 */
class ProgramPublicController extends Controller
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
     * Public Program Marketplace Listing with Search and Filters
     */
    public function publicListPrograms(Request $request)
    {
        try {
            // Call service with null business_id to enforce public visibility rules
            return $this->programService->allProgramSearchCommon($request, null, null);
        } catch (Exception $e) {
            Log::error('Public Program List Error: ' . $e->getMessage());
            return HttpStatus::serverError('Unable to load programs at this time.');
        }
    }

    /**
     * Program Landing Page Details
     */
    public function getPublicProgramDetails(Request $request, $code)
    {
        try {
            // Find the program by its human-readable code
            $program = Program::where('program_code', $code)->first();

            if (!$program) {
                return HttpStatus::notFound('Program not found.');
            }

            // Fetch full details via Service; handles token bypass for guests
            $response = $this->programService->allProgramSearchCommon($request, $program->program_id);

            // Check if service returned an error
            if ($response->getStatusCode() !== 200) {
                return $response;
            }

            $data = $response->getData(true);

            // Inject ACTIVE Schemes for the landing page
            // FIX: Added 'is_anchor' => false to ensure strict public scoping
            $schemeRequest = new Request([
                'program_id' => $program->program_id,
                'status'     => 'ACTIVE',
                'is_anchor'  => false
            ]);

            $schemeResponse = $this->programService->schemeSearchCommon($schemeRequest);
            $data['data']['program']['schemes'] = $schemeResponse->getData(true)['data']['list'] ?? [];

            // Inject ACTIVE Campaigns for the landing page
            // FIX: Added 'is_anchor' => false to ensure strict public scoping
            $campaignRequest = new Request([
                'program_id' => $program->program_id,
                'status'     => 'ACTIVE',
                'is_anchor'  => false
            ]);

            $campaignResponse = $this->programService->campaignSearchCommon($campaignRequest);
            $data['data']['program']['campaigns'] = $campaignResponse->getData(true)['data']['list'] ?? [];

            return response()->json($data);
        } catch (Exception $e) {
            Log::error('Public Program Details Error: ' . $e->getMessage());
            return HttpStatus::serverError('An error occurred while loading the landing page.');
        }
    }

    /**
     * Public Schemes List
     */
    public function publicListSchemes(Request $request, $program_id = null)
    {
        try {
            if ($program_id) {
                $request->merge(['program_id' => $program_id]);
            }

            // Force security constraint: Guests only see ACTIVE status
            $request->merge(['status' => 'ACTIVE', 'is_anchor' => false]);

            return $this->programService->schemeSearchCommon($request);
        } catch (Exception $e) {
            Log::error('Public List Schemes Error: ' . $e->getMessage());
            return HttpStatus::serverError('Unable to load schemes at this time.');
        }
    }

    /**
     * Public Campaigns List
     */
    public function publicListCampaigns(Request $request, $program_id = null)
    {
        try {
            if ($program_id) {
                $request->merge(['program_id' => $program_id]);
            }

            // Force security constraint: Guests only see ACTIVE status
            $request->merge(['status' => 'ACTIVE', 'is_anchor' => false]);

            return $this->programService->campaignSearchCommon($request);
        } catch (Exception $e) {
            Log::error('Public List Campaigns Error: ' . $e->getMessage());
            return HttpStatus::serverError('Unable to load campaigns at this time.');
        }
    }
}
