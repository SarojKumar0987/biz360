<?php

namespace App\Http\Controllers\Api\PublicUser;



use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use Exception;
use App\Services\PublicUserService;

class InquiryController extends Controller
{
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'business_id' => 'required|uuid|exists:business_profiles,business_id',
                'name' => 'required|string|max:255',
                'email' => 'required|email|max:255',
                'company_name' => 'required|string|max:255',
                'message' => 'required|string',
            ]);

            return PublicUserService::Create($validated);
        } catch (\Exception $e) {
            return HttpStatus::serverError('Server error: ' . $e->getMessage());
        }
    }
}
