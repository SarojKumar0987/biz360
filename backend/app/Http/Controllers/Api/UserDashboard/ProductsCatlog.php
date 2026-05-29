<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
// use App\Models\Program;
// use App\Models\program_memberships;
// use App\Models\ProgramScheme;
// use App\Models\BusinessProfile;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
//use App\Helpers\Validation\ProductValidator;
use Illuminate\Support\Facades\Storage;
use Exception;
use Carbon\Carbon;
use App\Services\ProductService;

class ProductsCatlog extends Controller
{
    public function create(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }
            // echo "hello";exit;

            return ProductService::CreateProduct($request);
        } catch (Exception $e) {
            return HttpStatus::serverError(
                'Server error: ' . $e->getMessage()
            );
        }
    }

    public function creatBusinessPage(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }
            // echo "hello";exit;

            return ProductService::CreateProfile($request);
        } catch (Exception $e) {
            return HttpStatus::serverError(
                'Server error: ' . $e->getMessage()
            );
        }
    }

    public function productListing(Request $request, $business_id)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }
            // echo "hello";exit;

            return ProductService::commonProductListing($request, $business_id);
        } catch (Exception $e) {
            return HttpStatus::serverError(
                'Server error: ' . $e->getMessage()
            );
        }
    }
    public function profileDetails(Request $request, $business_id)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }
            return ProductService::profileDetailsCommon($request, $business_id);
            // echo "hello";exit;
        } catch (Exception $e) {
            return HttpStatus::serverError(
                'Server error: ' . $e->getMessage()
            );
        }
    }

    public function profiledetailsuser(Request $request, $business_id)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }
            return ProductService::profiledetailsonlycommom($request, $business_id);
        } catch (Exception $e) {
            return HttpStatus::serverError(
                'Server error: ' . $e->getMessage()
            );
        }
    }
    public function ProductDetails(Request $request, $Product_id)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }
            return ProductService::ProductDetailscommom($request, $Product_id);
        } catch (Exception $e) {
            return HttpStatus::serverError(
                'Server error: ' . $e->getMessage()
            );
        }
    }
}
