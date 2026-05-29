<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Services\CustomerSearchService;
use Illuminate\Support\Facades\Log;
use Exception;

class UserCustomerSearchController extends Controller
{
    protected $customerSearchService;

    public function __construct(CustomerSearchService $customerSearchService)
    {
        $this->customerSearchService = $customerSearchService;
    }

    /**
     * Route 1: Search New Customer Flow
     */
    public function searchNewCustomer(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');

            $businessId = trim($request->business_id);
            if (!$businessId) return HttpStatus::badRequest('Business ID is required.');

            $gstin = trim($request->gstin ?? '');
            $b2bId = trim($request->b2b_id ?? '');

            if (!$gstin && !$b2bId) {
                return HttpStatus::badRequest('Please provide either a valid GSTIN or B2B ID to search.');
            }

            // Notice we are now passing $user->user_id 
            $result = $this->customerSearchService->searchNewCustomer($businessId, $user->user_id, $gstin, $b2bId);

            return response()->json([
                'status'  => true,
                'message' => "Customer details found using {$result['source']}",
                'data'    => [
                    'customers' => [ $result['data'] ] 
                ]
            ]);

        } catch (Exception $e) {
            Log::error('Search New Customer Error: ' . $e->getMessage());
            
            // Handle the new 403 Security Exception
            if ($e->getCode() === 403) {
                return HttpStatus::forbidden($e->getMessage());
            }

            if ($e->getCode() === 404) {
                return HttpStatus::notFound('Customer details not found. Please verify the GSTIN or B2B ID.');
            }
            return HttpStatus::serverError('Unable to fetch data, please try again.');
        }
    }

    /**
     * Route 2: Search Existing Customer
     */
    public function searchExistingCustomer(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');

            $businessId = trim($request->business_id);
            if (!$businessId) return HttpStatus::badRequest('Business ID is required.');

            $search = trim($request->input('search'));
            if (empty($search)) {
                return HttpStatus::badRequest('Please provide a search keyword.');
            }

            // Notice we are now passing $user->user_id 
            $customers = $this->customerSearchService->searchExistingCustomer($businessId, $user->user_id, $search);

            if ($customers->isEmpty()) {
                return HttpStatus::notFound('No existing customer matched your search query.');
            }

            return response()->json([
                'status'  => true,
                'message' => 'Customer details found',
                'data'    => [
                    'customers' => $customers
                ]
            ]);

        } catch (Exception $e) {
            Log::error('Search Existing Customer Error: ' . $e->getMessage());

            // Handle the new 403 Security Exception
            if ($e->getCode() === 403) {
                return HttpStatus::forbidden($e->getMessage());
            }

            return HttpStatus::serverError('An error occurred while searching existing customers.');
        }
    }
}