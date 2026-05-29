<?php

namespace App\Http\Controllers\Api\PublicUser;

use App\Services\ProductSubcategoryService;
use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Exception;

class PublicSubcategoryController extends Controller
{
    protected ProductSubcategoryService $subcategoryService;

    public function __construct(ProductSubcategoryService $subcategoryService)
    {
        $this->subcategoryService = $subcategoryService;
    }

    public function listOrShow(Request $request, ?string $subcategory_id = null)
    {
        try {
            $with = ['category:id,category_name'];

            if ($subcategory_id) {
                $subcategory = $this->subcategoryService->find($subcategory_id, $with);

                if (!$subcategory->is_active) {
                    return HttpStatus::notFound('Subcategory not found.');
                }

                return HttpStatus::success('Subcategory retrieved successfully.', $subcategory->toArray());
            }

            $filters = $request->all();
            $filters['is_active'] = true; 

            $subcategories = $this->subcategoryService->list($filters, $with);

            return HttpStatus::success('Subcategories retrieved successfully.', $subcategories->toArray());
            
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('Subcategory not found.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}