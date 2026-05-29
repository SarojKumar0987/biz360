<?php

namespace App\Http\Controllers\Api\AdminDashboard;

use App\Services\ProductSubcategoryService;
use App\Helpers\Validation\ProductSubcategoryValidation;
use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Exception;

class ProductSubcategoryController extends Controller
{
    protected ProductSubcategoryService $subcategoryService;

    public function __construct(ProductSubcategoryService $subcategoryService)
    {
        $this->subcategoryService = $subcategoryService;
    }

    private function checkAdminAuth(Request $request)
    {
        $admin = $request->user('admin');
        if (!$admin) {
            throw new HttpResponseException(HttpStatus::unauthorized('Unauthorized admin.'));
        }
        return $admin;
    }

    public function storeOrUpdate(Request $request)
    {
        try {
            $this->checkAdminAuth($request);

            $validatedData = ProductSubcategoryValidation::validateAdminUpsert($request->all());
            $subcategory = $this->subcategoryService->upsert($validatedData);

            $id = $validatedData['id'] ?? $validatedData['subcategory_id'] ?? null;
            $message = $id ? 'Subcategory updated successfully.' : 'Subcategory created successfully.';

            return HttpStatus::success($message, $subcategory->toArray());
        } catch (ValidationException $e) {
            return response()->json([
                'status'  => false,
                'message' => collect($e->errors())->flatten()->first()
            ], 422);
        } catch (Exception $e) {
            return HttpStatus::serverError('An error occurred: ' . $e->getMessage());
        }
    }

    public function listOrShow(Request $request, ?string $subcategory_id = null)
    {
        try {
            $this->checkAdminAuth($request);

            // Fetching full category relationship. Omitted 'products' to avoid errors if model isn't ready.
            $with = ['category'];

            if ($subcategory_id) {
                $subcategory = $this->subcategoryService->find($subcategory_id, $with);
                return HttpStatus::success('Subcategory retrieved successfully.', $subcategory->toArray());
            }

            $subcategories = $this->subcategoryService->list($request->all(), $with);
            return HttpStatus::success('Subcategories retrieved successfully.', $subcategories->toArray());
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('Subcategory not found.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    public function destroy(Request $request, string $subcategory_id)
    {
        try {
            $this->checkAdminAuth($request);
            $this->subcategoryService->delete($subcategory_id);
            return HttpStatus::success('Subcategory deleted successfully.');
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('Subcategory not found.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}
