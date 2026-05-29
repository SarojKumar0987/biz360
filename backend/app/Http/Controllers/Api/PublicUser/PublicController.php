<?php

namespace App\Http\Controllers\Api\PublicUser;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use Exception;
use App\Services\ProductService;

class PublicController extends Controller
{
    public function productListing(Request $request)
    {
        try {

            return ProductService::productListingPublic($request);
        } catch (\Exception $e) {
            return HttpStatus::serverError('Server error: ' . $e->getMessage());
        }
    }
    public function profileDetails(Request $request, $business_id)
    {
        try {
            return ProductService::profileDetailsCommon($request, $business_id);
        } catch (\Exception $e) {
            return HttpStatus::serverError('Server error: ' . $e->getMessage());
        }
    }
}
