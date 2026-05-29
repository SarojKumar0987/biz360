<?php

namespace App\Http\Controllers\Api\CommonDashboard;

use App\Http\Controllers\Controller;
use App\Services\LenderService;
use Illuminate\Http\Request;
use Exception;

class LenderController extends Controller
{
    protected $lenderService;
    public function __construct(LenderService $lenderService)
    {
        $this->lenderService = $lenderService;
    }


    //List all lenders for both Admin and User applications.

    public function index(Request $request)
    {
        try {
            $isAdmin = $request->user()?->tokenCan('role:admin') || $request->is('api/admin/*');
            $filters = [
                'search'      => $request->query('search'),
                'lender_type' => $request->query('lender_type'),
                'is_active'   => $request->query('is_active'),
                'per_page'    => $request->query('per_page'),
                'is_admin'    => $isAdmin
            ];

            // Fetch the paginated data
            $lenders = $this->lenderService->getLenderList($filters);
            return response()->json([
                'status'  => true,
                'message' => 'Lenders retrieved successfully.',
                'data'    => $lenders->items(),
                'pagination' => [
                    'total'        => $lenders->total(),
                    'per_page'     => $lenders->perPage(),
                    'current_page' => $lenders->currentPage(),
                    'last_page'    => $lenders->lastPage()
                ]
            ]);
        } catch (Exception $e) {
            return response()->json([
                'status'  => false,
                'message' => 'Error fetching lenders: ' . $e->getMessage()
            ], 400);
        }
    }
}
