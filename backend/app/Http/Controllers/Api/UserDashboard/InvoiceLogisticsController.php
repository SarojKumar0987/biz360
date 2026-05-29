<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Services\InvoiceLogisticsService;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;
use Exception;

class InvoiceLogisticsController extends Controller
{
    protected $logisticsService;

    public function __construct(InvoiceLogisticsService $logisticsService)
    {
        $this->logisticsService = $logisticsService;
    }

    /**
     * Reusable Validation Rules for both Creating and Updating
     */
    private function getValidationRules(): array
    {
        return [
            'invoice_id'             => 'required|string',
            'business_id'            => 'required|string',
            'delivery_type'          => 'required|string|max:50',
            'transporter_name'       => 'nullable|string|max:100',
            'transporter_gstin'      => 'nullable|string|max:15',
            'vehicle_number'         => 'nullable|string|max:20',
            'lr_number'              => 'nullable|string|max:50',
            'tracking_number'        => 'nullable|string|max:50',
            'dispatch_date'          => 'nullable|date',
            'expected_delivery_date' => 'nullable|date|after_or_equal:dispatch_date',
            'distance_km'            => 'nullable|integer',
            'status'                 => 'nullable|string|max:30',
            'delivery_notes'         => 'nullable|string',
        ];
    }

    /**
     * CREATE: Add initial Logistics details
     * POST /api/user/invoices/add-logistics
     */
    public function store(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');

            $request->validate($this->getValidationRules());

            $logistics = $this->logisticsService->addOrUpdateLogistics(
                $request->input('business_id'),
                $user->user_id,
                $request->input('invoice_id'),
                $request->all()
            );

            return HttpStatus::success("Logistics details saved successfully.", ['logistics' => $logistics]);
        } catch (ValidationException $e) {
            return HttpStatus::unprocessableEntity($e->validator->errors()->first() ?? 'Validation Error', $e->errors());
        } catch (Exception $e) {
            Log::error('Invoice Logistics Store Error: ' . $e->getMessage());

            if ($e->getCode() === 403) return HttpStatus::forbidden($e->getMessage());
            if ($e->getCode() === 404) return HttpStatus::notFound($e->getMessage());

            return HttpStatus::serverError('Unable to save logistics details.');
        }
    }

    /**
     * EDIT: Update existing Logistics details
     * PUT /api/user/invoices/update-logistics
     */
    public function update(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');

            // Uses the exact same validation rules as creation
            $request->validate($this->getValidationRules());

            $logistics = $this->logisticsService->addOrUpdateLogistics(
                $request->input('business_id'),
                $user->user_id,
                $request->input('invoice_id'),
                $request->all()
            );

            return HttpStatus::success("Logistics details updated successfully.", ['logistics' => $logistics]);
        } catch (ValidationException $e) {
            return HttpStatus::unprocessableEntity($e->validator->errors()->first() ?? 'Validation Error', $e->errors());
        } catch (Exception $e) {
            Log::error('Invoice Logistics Update Error: ' . $e->getMessage());

            if ($e->getCode() === 403) return HttpStatus::forbidden($e->getMessage());
            if ($e->getCode() === 404) return HttpStatus::notFound($e->getMessage());

            return HttpStatus::serverError('Unable to update logistics details.');
        }
    }

    /**
     * READ: Fetch Logistics details
     * GET /api/user/invoices/logistics-details/{invoice_id}
     */
    public function show(Request $request, $invoice_id)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');

            // Call the new service method that only requires user_id and invoice_id
            $logistics = $this->logisticsService->getLogisticsByInvoiceOnly(
                $user->user_id,
                $invoice_id
            );

            if (!$logistics) {
                return HttpStatus::success("No logistics details found for this invoice.", ['logistics' => null]);
            }

            return HttpStatus::success("Logistics details retrieved.", ['logistics' => $logistics]);

        } catch (Exception $e) {
            Log::error('Invoice Logistics Fetch Error: ' . $e->getMessage());
            
            if ($e->getCode() === 403) return HttpStatus::forbidden($e->getMessage());
            if ($e->getCode() === 404) return HttpStatus::notFound($e->getMessage());
            
            return HttpStatus::serverError('Unable to fetch logistics details.');
        }
    }
}
