<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Services\ProductCategoryService;
use App\Helpers\Validation\ProductCategoryValidation;
use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Exception;

class UserCategoryController extends Controller
{
    protected ProductCategoryService $categoryService;

    public function __construct(ProductCategoryService $categoryService)
    {
        $this->categoryService = $categoryService;
    }

    /**
     * Create a new category (User/Business limited payload).
     * Only requires industry_id and category_name.
     */
    public function store(Request $request)
    {
        try {
            // Validate using the Business/User specific rules
            $validatedData = ProductCategoryValidation::validateBusinessCreate($request->all());

            // Force default values for categories created by a user
            $validatedData['is_active'] = true;

            // Create the category
            $category = $this->categoryService->upsert($validatedData);

            return HttpStatus::success('Category created successfully.', $category->toArray());
        } catch (ValidationException $e) {
            // Extract the very first validation error message as a simple string
            return response()->json([
                'status'  => false,
                'message' => collect($e->errors())->flatten()->first()
            ], 422);
        } catch (Exception $e) {
            return HttpStatus::serverError('An error occurred: ' . $e->getMessage());
        }
    }

    /**
     * List active categories (with optional search and pagination).
     */
    public function listActive(Request $request)
    {
        try {
            $filters = $request->all();

            // Force the query to ONLY return active categories for users
            $filters['is_active'] = true;

            $categories = $this->categoryService->list($filters);

            return HttpStatus::success('Categories retrieved successfully.', $categories->toArray());
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}
