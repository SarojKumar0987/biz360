<?php

namespace App\Http\Controllers\Api\AdminDashboard;

use App\Services\ProductCatalogService;
use App\Helpers\Validation\ProductCatalogValidation;
use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\Exceptions\HttpResponseException;
use Exception;

class ProductCatalogController extends Controller
{
    protected ProductCatalogService $productService;

    public function __construct(ProductCatalogService $productService)
    {
        $this->productService = $productService;
    }

    private function checkAdminAuth(Request $request)
    {
        $admin = $request->user('admin');

        if (!$admin) {
            throw new HttpResponseException(
                HttpStatus::unauthorized('Unauthorized admin.')
            );
        }

        return $admin;
    }

    private function checkAnyAuth(Request $request)
    {
        $admin = $request->user('admin');
        $user  = $request->user('user');

        if (!$admin && !$user) {
            throw new HttpResponseException(
                HttpStatus::unauthorized('Authentication required.')
            );
        }

        return $admin ?? $user;
    }

    /**
     * GET /api/products
     */
    public function index(Request $request)
    {
        try {

            $products = $this->productService->list($request->all());

            return HttpStatus::success(
                'Products retrieved successfully.',
                $products->toArray()
            );
        } catch (Exception $e) {

            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * GET /api/products/{id}
     */
    public function show(Request $request, string $id)
    {
        try {

            $this->checkAnyAuth($request);

            $product = $this->productService->find($id);

            if (!$product) {
                return HttpStatus::notFound('Product not found.');
            }

            return HttpStatus::success(
                'Product retrieved successfully.',
                $product->toArray()
            );
        } catch (Exception $e) {

            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * POST /api/admin/products
     */
    public function store(Request $request)
    {
        try {

            $this->checkAdminAuth($request);

            $validated = ProductCatalogValidation::validateStore(
                $request->all()
            );

            $product = $this->productService->create($validated);

            return HttpStatus::created(
                'Product created successfully.',
                $product->toArray()
            );
        } catch (Exception $e) {

            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * PUT/PATCH /api/admin/products/{id}
     */
    public function update(Request $request, string $id)
    {
        try {

            $this->checkAdminAuth($request);

            $data = array_filter(
                $request->all(),
                fn($value) => !is_null($value)
            );

            if (empty($data)) {
                return HttpStatus::unprocessableEntity(
                    'No data provided for update.'
                );
            }

            $product = $this->productService->update($id, $data);

            if (!$product) {
                return HttpStatus::notFound('Product not found.');
            }

            return HttpStatus::success(
                'Product updated successfully.',
                $product->toArray()
            );
        } catch (Exception $e) {

            return HttpStatus::serverError($e->getMessage());
        }
    }

    /**
     * DELETE /api/admin/products/{id}
     */
    public function destroy(Request $request, string $id)
    {
        try {

            $this->checkAdminAuth($request);

            $deleted = $this->productService->delete($id);

            if (!$deleted) {
                return HttpStatus::notFound('Product not found.');
            }

            return HttpStatus::success(
                'Product deleted successfully.'
            );
        } catch (Exception $e) {

            return HttpStatus::serverError($e->getMessage());
        }
    }
}
