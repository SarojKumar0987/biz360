<?php

namespace App\Http\Controllers\Api\AdminDashboard;

use App\Services\IndustryService;
use App\Helpers\Validation\IndustryValidation;
use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Exception;

class IndustryController extends Controller
{
    protected IndustryService $industryService;

    public function __construct(IndustryService $industryService)
    {
        $this->industryService = $industryService;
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

            $validatedData = IndustryValidation::validateUpsert($request->all());

            $industry = $this->industryService->upsert($validatedData);

            $id = $validatedData['id'] ?? $validatedData['industry_id'] ?? null;
            $message = $id ? 'Industry updated successfully.' : 'Industry created successfully.';

            return HttpStatus::success($message, $industry->toArray());

        } catch (ValidationException $e) {
            
            // Extract the very first validation error message as a simple string
            $errorMessage = collect($e->errors())->flatten()->first();
            
            return response()->json([
                'status'  => false,
                'message' => $errorMessage
            ], 422); // 422 Unprocessable Entity
            
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('The industry you are trying to update does not exist.');
        } catch (Exception $e) {
            return HttpStatus::serverError('An error occurred: ' . $e->getMessage());
        }
    }

    public function listOrShow(Request $request, ?string $industry_id = null)
    {
        try {
            $this->checkAdminAuth($request);

            if ($industry_id) {
                $industry = $this->industryService->find($industry_id);
                return HttpStatus::success('Industry retrieved successfully.', $industry->toArray());
            }

            $industries = $this->industryService->list($request->all());
            return HttpStatus::success('Industries retrieved successfully.', $industries->toArray());

        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('Industry not found.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    public function destroy(Request $request, string $industry_id)
    {
        try {
            $this->checkAdminAuth($request);
            $this->industryService->delete($industry_id);
            
            return HttpStatus::success('Industry deleted successfully.');
        } catch (ModelNotFoundException $e) {
            return HttpStatus::notFound('Industry not found.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }
}