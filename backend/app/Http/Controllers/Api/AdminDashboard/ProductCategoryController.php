<?php

namespace App\Http\Controllers\Api\AdminDashboard;

use App\Services\ProductCategoryService;
use App\Helpers\Validation\ProductCategoryValidation;
use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Exception;

class ProductCategoryController extends Controller
{
    protected ProductCategoryService $categoryService;

    public function __construct(ProductCategoryService $categoryService)
    {
        $this->categoryService = $categoryService;
    }

    /**
     * Ensure the request is made by an authenticated admin.
     */
    private function checkAdminAuth(Request $request)
    {
        $admin = $request->user('admin');
        if (!$admin) {
            throw new HttpResponseException(HttpStatus::unauthorized('Unauthorized admin.'));
        }
        return $admin;
    }

    /**
     * Create a new category or update an existing one.
     */
    public function storeOrUpdate(Request $request)
    {
        try {
            $this->checkAdminAuth($request);

            // Validate using the Admin specific rules
            $validatedData = ProductCategoryValidation::validateAdminUpsert($request->all());

            // Perform Upsert (Create or Update)
            $category = $this->categoryService->upsert($validatedData);

            $id = $validatedData['id'] ?? $validatedData['category_id'] ?? null;
            $message = $id ? 'Category updated successfully.' : 'Category created successfully.';

            return HttpStatus::success($message, $category->toArray());
        } catch (ValidationException $e) {
            // Extract the very first validation error message as a simple string
            return response()->json([
                'status'  => false,
                'message' => collect($e->errors())->flatten()->first()
            ], 422);
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('The category you are trying to update does not exist.');
        } catch (Exception $e) {
            return HttpStatus::serverError('An error occurred: ' . $e->getMessage());
        }
    }

    /**
     * List all categories (with filters) or show a specific category by ID.
     */
    public function listOrShow(Request $request, ?string $category_id = null)
    {
        try {
            $this->checkAdminAuth($request);

            if ($category_id) {
                $category = $this->categoryService->find($category_id);
                return HttpStatus::success('Category retrieved successfully.', $category->toArray());
            }

            $categories = $this->categoryService->list($request->all());
            return HttpStatus::success('Categories retrieved successfully.', $categories->toArray());
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('Category not found.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * Delete a category (Soft delete + removes uploaded images).
     */
    public function destroy(Request $request, string $category_id)
    {
        try {
            $this->checkAdminAuth($request);

            $this->categoryService->delete($category_id);

            return HttpStatus::success('Category deleted successfully.');
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('Category not found.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}
