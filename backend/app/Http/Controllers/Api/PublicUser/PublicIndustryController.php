<?php

namespace App\Http\Controllers\Api\PublicUser;

use App\Services\IndustryService;
use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Exception;

class PublicIndustryController extends Controller
{
    protected IndustryService $industryService;

    public function __construct(IndustryService $industryService)
    {
        $this->industryService = $industryService;
    }

    public function listOrShow(Request $request, ?string $industry_id = null)
    {
        try {
            if ($industry_id) {
                $industry = $this->industryService->find($industry_id);

                if (!$industry->is_active) {
                    return HttpStatus::notFound('Industry not found.');
                }

                return HttpStatus::success('Industry retrieved successfully.', $industry->toArray());
            }

            $filters = $request->all();
            $filters['is_active'] = true;

            $industries = $this->industryService->list($filters);

            return HttpStatus::success('Industries retrieved successfully.', $industries->toArray());
            
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('Industry not found.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}