<?php

namespace App\Http\Traits;

use Illuminate\Http\Request;
use App\Models\BusinessProfile;
use App\Helpers\Response\HttpStatus;

trait AuthenticatesBusiness
{
    /**
     * Get authenticated user and validate business ownership.
     *
     * @param Request $request
     * @param string $businessId
     * @return BusinessProfile|\Illuminate\Http\JsonResponse
     */
    private function getAuthenticatedBusiness(Request $request, string $businessId)
    {
        $user = $request->user();
        if (!$user) {
            return HttpStatus::unauthorized('Unauthorized user.');
        }

        $business = BusinessProfile::where('business_id', trim($businessId))
            ->where('user_id', $user->user_id)
            ->first();

        if (!$business) {
            return HttpStatus::forbidden('Business not found or unauthorized access.');
        }

        return $business;
    }


    /**
     * Get authenticated business.
     * If no business_id provided, returns the user's first business.
     *
     * @param Request $request
     * @return BusinessProfile|\Illuminate\Http\JsonResponse
     */
    private function AuthenticatedBusinessdata(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return HttpStatus::unauthorized('Unauthorized user.');
        }

        $businessId = $request->input('business_id');

        // If no business_id sent, fallback to user's first business
        if (!$businessId) {
            $business = BusinessProfile::where('user_id', $user->user_id)->first();
            if (!$business) {
                return HttpStatus::forbidden('No business found for this user.');
            }
            return $business;
        }

        // business_id provided – verify ownership
        $business = BusinessProfile::where('business_id', trim($businessId))
            ->where('user_id', $user->user_id)
            ->first();

        if (!$business) {
            return HttpStatus::forbidden('Business not found or unauthorized access.');
        }

        return $business;
    }
}
