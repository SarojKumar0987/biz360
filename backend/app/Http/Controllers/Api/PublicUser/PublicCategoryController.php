<?php

namespace App\Http\Controllers\Api\PublicUser;

use App\Services\ProductCategoryService;
use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Exception;

class PublicCategoryController extends Controller
{
    protected ProductCategoryService $categoryService;

    public function __construct(ProductCategoryService $categoryService)
    {
        $this->categoryService = $categoryService;
    }

    /**
     * List all active categories OR show a single active category by ID.
     * 100% Read-Only.
     */
    public function listOrShow(Request $request, ?string $category_id = null)
    {
        try {
            // 1. If an ID is provided, return that single category
            if ($category_id) {
                $category = $this->categoryService->find($category_id);

                // Security Check: If it is inactive, pretend it doesn't exist
                if (!$category->is_active) {
                    return HttpStatus::notFound('Category not found.');
                }

                return HttpStatus::success('Category retrieved successfully.', $category->toArray());
            }

            // 2. If no ID is provided, list all categories
            $filters = $request->all();
            
            // Force the query to ONLY return active categories
            $filters['is_active'] = true; 

            $categories = $this->categoryService->list($filters);

            return HttpStatus::success('Categories retrieved successfully.', $categories->toArray());
            
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('Category not found.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}