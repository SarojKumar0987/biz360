<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Services\ProductSubcategoryService;
use App\Helpers\Validation\ProductSubcategoryValidation;
use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Exception;

class UserSubcategoryController extends Controller
{
    protected ProductSubcategoryService $subcategoryService;

    public function __construct(ProductSubcategoryService $subcategoryService)
    {
        $this->subcategoryService = $subcategoryService;
    }

    public function store(Request $request)
    {
        try {
            $validatedData = ProductSubcategoryValidation::validateBusinessCreate($request->all());
            
            $validatedData['is_active'] = true; 

            $subcategory = $this->subcategoryService->upsert($validatedData);

            return HttpStatus::success('Subcategory created successfully.', $subcategory->toArray());

        } catch (ValidationException $e) {
            return response()->json([
                'status'  => false,
                'message' => collect($e->errors())->flatten()->first()
            ], 422); 
        } catch (Exception $e) {
            return HttpStatus::serverError('An error occurred: ' . $e->getMessage());
        }
    }

    public function listActive(Request $request)
    {
        try {
            $filters = $request->all();
            $filters['is_active'] = true; 
            
            $with = ['category:id,category_name'];
            
            $subcategories = $this->subcategoryService->list($filters, $with);

            return HttpStatus::success('Subcategories retrieved successfully.', $subcategories->toArray());
            
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}