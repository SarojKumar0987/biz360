<?php

namespace App\Services;

use App\Models\SalesInvoice;
use App\Models\FinancingRequest;
use App\Models\ExternalFinancedInvoice;
use Illuminate\Support\Facades\DB;
use Exception;

class FinancingService
{

    // USER: INTERNAL FINANCING LOGIC

    public function createInternalRequest(string $invoiceId, string $businessId, float $amount, string $actionById): FinancingRequest
    {
        $invoice = $this->validateInvoiceForFinancing($invoiceId, $businessId, $amount);

        if ($invoice->financing_status !== null && !in_array($invoice->financing_status, ['REJECTED', 'CANCELLED'])) {
            throw new Exception("You cannot create a Duplicate Financing Request, Please Check Existing Requests.");
        }

        if (ExternalFinancedInvoice::where('invoice_id', $invoiceId)->exists()) {
            throw new Exception("Cannot request internal financing because this invoice is already marked as externally financed.");
        }

        if (FinancingRequest::where('invoice_id', $invoiceId)->whereIn('request_status', ['requested', 'processing', 'approved', 'disbursed'])->exists()) {
            throw new Exception("An active financing request already exists for this invoice.");
        }

        return DB::transaction(function () use ($invoiceId, $businessId, $amount, $actionById, $invoice) {
            $request = FinancingRequest::create([
                'invoice_id'       => $invoiceId,
                'business_id'      => $businessId,
                'requested_amount' => $amount,
                'request_status'   => 'requested',
            ]);
            $invoice->update(['financing_status' => 'REQUESTED']);

            $invoice->lifecycles()->create([
                'status_tag'   => 'INTERNAL_FINANCING_REQUESTED',
                'action_by'    => 'SELLER',
                'action_by_id' => $actionById,
                'remarks'      => "Requested internal financing of: {$amount}"
            ]);

            return $request;
        });
    }

    public function editInternalRequest(string $requestId, string $businessId, float $newAmount): void
    {
        $request = FinancingRequest::with('invoice')->where('request_id', $requestId)->where('business_id', $businessId)->firstOrFail();
        if ($request->request_status !== 'requested') throw new Exception("You can only edit requests that are in the initial 'requested' status.");
        if ($newAmount > $request->invoice->total_amount) throw new Exception("Amount cannot exceed total invoice value.");

        $request->update(['requested_amount' => $newAmount]);
    }

    public function cancelInternalRequest(string $requestId, string $businessId): void
    {
        DB::transaction(function () use ($requestId, $businessId) {
            $request = FinancingRequest::with('invoice')->where('request_id', $requestId)->where('business_id', $businessId)->firstOrFail();
            if ($request->request_status !== 'requested') throw new Exception("Only requests in 'requested' status can be cancelled.");

            $request->update(['request_status' => 'cancelled']);


            $request->invoice->update(['financing_status' => null]);
        });
    }

    // USER: EXTERNAL FINANCING LOGIC
    public function markAsExternallyFinanced(string $invoiceId, string $businessId, array $data): void
    {
        $invoice = $this->validateInvoiceForFinancing($invoiceId, $businessId, $data['financed_amount']);
        if ($invoice->financing_status === 'APPROVED' || $invoice->payment_route === 'LENDER') {
            throw new Exception("This invoice is already marked as financed.");
        }

        // 🚨 NEW: Rule 1 - Cannot mark external if active internal request exists
        $hasActiveInternal = FinancingRequest::where('invoice_id', $invoiceId)
            ->whereNotIn('request_status', ['reject', 'rejected', 'cancelled']) // Added both reject/rejected just in case
            ->exists();

        if ($hasActiveInternal) {
            throw new Exception("Cannot mark as externally financed because an active internal financing request is currently under review.");
        }

        DB::transaction(function () use ($invoice, $data) {
            $lenderId = $data['lender_id'] ?? null;
            $bankDetails = $data['lender_bank_details'] ?? [];
            if (!$lenderId && isset($data['custom_lender_name'])) $bankDetails['custom_lender_name'] = $data['custom_lender_name'];

            ExternalFinancedInvoice::create([
                'invoice_id'          => $invoice->invoice_id,
                'lender_id'           => $lenderId,
                'financed_amount'     => $data['financed_amount'],
                'interest_rate'       => $data['interest_rate'] ?? null,
                'tenure_days'         => $data['tenure_days'] ?? null,
                'payment_route'       => 'lender',
                'lender_bank_details' => $bankDetails,
            ]);
            $invoice->update(['financing_status' => 'APPROVED', 'financing_lender_id' => $lenderId, 'payment_route' => 'LENDER', 'invoice_locked' => 1]);
        });
    }

    public function editExternalFinanced(string $externalId, string $businessId, array $data): void
    {
        DB::transaction(function () use ($externalId, $businessId, $data) {
            $externalRecord = ExternalFinancedInvoice::with('invoice')->where('id', $externalId)->firstOrFail();
            if ($externalRecord->invoice->business_id !== $businessId) throw new Exception("Unauthorized access.");

            $lenderId = $data['lender_id'] ?? $externalRecord->lender_id;
            $bankDetails = $data['lender_bank_details'] ?? $externalRecord->lender_bank_details;
            if (isset($data['custom_lender_name'])) $bankDetails['custom_lender_name'] = $data['custom_lender_name'];

            $externalRecord->update([
                'lender_id'           => $lenderId,
                'financed_amount'     => $data['financed_amount'] ?? $externalRecord->financed_amount,
                'interest_rate'       => $data['interest_rate'] ?? $externalRecord->interest_rate,
                'tenure_days'         => $data['tenure_days'] ?? $externalRecord->tenure_days,
                'lender_bank_details' => $bankDetails,
            ]);
            $externalRecord->invoice->update(['financing_lender_id' => $lenderId]);
        });
    }

    public function cancelExternalFinanced(string $externalId, string $businessId): void
    {
        DB::transaction(function () use ($externalId, $businessId) {
            $externalRecord = ExternalFinancedInvoice::with('invoice')->where('id', $externalId)->firstOrFail();
            if ($externalRecord->invoice->business_id !== $businessId) throw new Exception("Unauthorized access.");

            $invoice = $externalRecord->invoice;
            $externalRecord->delete();
            $invoice->update(['financing_status' => null, 'financing_lender_id' => null, 'payment_route' => 'SELLER']);
        });
    }

    // ADMIN: PROCESSING LOGIC
    public function processAdminRequest(string $requestId, string $adminId): void
    {
        DB::transaction(function () use ($requestId, $adminId) {
            $request = FinancingRequest::with('invoice')->findOrFail($requestId);
            if ($request->request_status !== 'requested') throw new Exception("Invalid status for processing.");

            $request->update(['request_status' => 'processing', 'processed_by_id' => $adminId]);
            //$request->invoice->update(['financing_status' => 'PROCESSING']);
        });
    }

    public function approveAdminRequest(string $requestId, string $adminId, array $data): void
    {
        DB::transaction(function () use ($requestId, $adminId, $data) {
            $request = FinancingRequest::with('invoice')->findOrFail($requestId);
            if ($request->request_status !== 'processing') throw new Exception("Must be in processing state to approve.");

            $request->update(['request_status' => 'approved', 'processed_by_id' => $adminId, 'processed_at' => now()]);

            ExternalFinancedInvoice::create([
                'invoice_id'          => $request->invoice_id,
                'request_id'          => $request->request_id,
                'lender_id'           => $data['lender_id'],
                'financed_amount'     => $data['approved_amount'],
                'interest_rate'       => $data['interest_rate'] ?? null,
                'tenure_days'         => $data['tenure_days'] ?? null,
                'payment_route'       => 'lender',
                'lender_bank_details' => $data['lender_bank_details'] ?? null,
            ]);
            $request->invoice->update(['financing_status' => 'APPROVED', 'financing_lender_id' => $data['lender_id'], 'payment_route' => 'LENDER', 'invoice_locked' => 1]);
        });
    }

    public function rejectAdminRequest(string $requestId, string $adminId, string $reason): void
    {
        DB::transaction(function () use ($requestId, $adminId, $reason) {
            $request = FinancingRequest::with('invoice')->findOrFail($requestId);
            $request->update(['request_status' => 'reject', 'processed_by_id' => $adminId, 'admin_remarks' => $reason, 'processed_at' => now()]);

            $request->invoice->update(['financing_status' => 'REJECTED']);
        });
    }

    public function disburseAdminRequest(string $requestId, string $adminId, string $utrNumber): void
    {
        DB::transaction(function () use ($requestId, $adminId, $utrNumber) {
            $request = FinancingRequest::with('invoice', 'externalFinancing')->findOrFail($requestId);
            $request->update(['request_status' => 'disbursed', 'processed_by_id' => $adminId]);

            if ($request->externalFinancing) {
                $request->externalFinancing->update(['disbursement_reference_no' => $utrNumber, 'disbursed_at' => now()]);
            }
            //$request->invoice->update(['financing_status' => 'DISBURSED']);
        });
    }


    // HELPERS

    private function validateInvoiceForFinancing(string $invoiceId, string $businessId, float $amount): SalesInvoice
    {
        $invoice = SalesInvoice::where('invoice_id', $invoiceId)->where('business_id', $businessId)->first();
        if (!$invoice) throw new Exception("Invoice not found.");

        if ($amount > $invoice->total_amount) throw new Exception("Amount cannot exceed total.");
        if ($invoice->payment_status === 'PAID') {
            throw new Exception("Cannot finance an invoice that is already fully paid.");
        }
        if ($invoice->current_status === 'CANCELLED') {
            throw new Exception("Cannot finance a cancelled invoice.");
        }
        if (!$invoice->invoice_locked) throw new Exception("Invoice must be locked.");
        if (!$invoice->lifecycles()->where('status_tag', 'ACCEPTED')->exists()) {
            throw new Exception("Invoice must be ACCEPTED by buyer.");
        }

        return $invoice;
    }
}
