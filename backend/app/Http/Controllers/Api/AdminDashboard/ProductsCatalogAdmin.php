<?php

namespace App\Http\Controllers\Api\AdminDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Models\Program;
use App\Models\AdminUser;
use Exception;
use App\Services\ProductService;

class ProductsCatalogAdmin extends Controller
{
    public function productListing(Request $request, $business_id)
    {
        try {
            $authUser = $request->user();
            if (!$authUser) return HttpStatus::unauthorized('Unauthorized user.');

            // 1. Identity Check
            $isAdminRecord = AdminUser::where('admin_id', $authUser->admin_id)->exists();
            if (!$isAdminRecord) {
                return HttpStatus::unauthorized('Unauthorised user.');
            }

            return ProductService::commonProductListing($request, $business_id);
        } catch (\Exception $e) {
            return HttpStatus::serverError('Server error: ' . $e->getMessage());
        }
    }
    public function ProductDetails(Request $request, $Product_id)
    {
        try {
            $authUser = $request->user();
            if (!$authUser) return HttpStatus::unauthorized('Unauthorized user.');

            // 1. Identity Check
            $isAdminRecord = AdminUser::where('admin_id', $authUser->admin_id)->exists();
            if (!$isAdminRecord) {
                return HttpStatus::unauthorized('Unauthorised user.');
            }

            return ProductService::ProductDetailscommom($request, $Product_id);
        } catch (\Exception $e) {
            return HttpStatus::serverError('Server error: ' . $e->getMessage());
        }
    }
    public function create(Request $request)
    {
        try {
            $authUser = $request->user();
            if (!$authUser) return HttpStatus::unauthorized('Unauthorized user.');

            // 1. Identity Check
            $isAdminRecord = AdminUser::where('admin_id', $authUser->admin_id)->exists();
            if (!$isAdminRecord) {
                return HttpStatus::unauthorized('Unauthorised user.');
            }
            // echo "hello";exit;

            return ProductService::CreateProduct($request);
        } catch (Exception $e) {
            return HttpStatus::serverError(
                'Server error: ' . $e->getMessage()
            );
        }
    }
}
