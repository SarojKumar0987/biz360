<?php

namespace App\Services;

use App\Models\BusinessProfile;
use App\Models\SalesInvoice;
use App\Models\InvoiceLogisticsDetail;
use Exception;

class InvoiceLogisticsService
{
    /**
     * SECURITY: Verify the chain of ownership (User -> Business -> Invoice)
     * This strictly prevents IDOR (Insecure Direct Object Reference) attacks.
     */
    private function verifyInvoiceOwnership(string $businessId, string $userId, string $invoiceId): SalesInvoice
    {
        // 1. Verify user owns the business
        $business = BusinessProfile::where('business_id', $businessId)
            ->where('user_id', $userId)
            ->first();
            
        if (!$business) {
            throw new Exception("Unauthorized: You do not have access to this business profile.", 403);
        }

        // 2. Verify business owns the invoice
        $invoice = SalesInvoice::where('invoice_id', $invoiceId)
            ->where('business_id', $businessId)
            ->first();
            
        if (!$invoice) {
            throw new Exception("Invoice not found or does not belong to this business.", 404);
        }

        return $invoice;
    }

    /**
     * CORE ACTION: Add new or Update existing Logistics Details
     */
    public function addOrUpdateLogistics(string $businessId, string $userId, string $invoiceId, array $data): InvoiceLogisticsDetail
    {
        // 1. Strict Ownership Check
        $this->verifyInvoiceOwnership($businessId, $userId, $invoiceId);

        // 2. Prepare the payload (Strip out anything not fillable)
        $payload = [
            'delivery_type'          => $data['delivery_type'],
            'transporter_name'       => $data['transporter_name'] ?? null,
            'transporter_gstin'      => $data['transporter_gstin'] ?? null,
            'vehicle_number'         => $data['vehicle_number'] ?? null,
            'lr_number'              => $data['lr_number'] ?? null,
            'tracking_number'        => $data['tracking_number'] ?? null,
            'dispatch_date'          => $data['dispatch_date'] ?? null,
            'expected_delivery_date' => $data['expected_delivery_date'] ?? null,
            'distance_km'            => $data['distance_km'] ?? null,
            'status'                 => $data['status'] ?? 'PENDING',
            'delivery_notes'         => $data['delivery_notes'] ?? null,
        ];

        // 3. Create if it doesn't exist, Update if it does
        return InvoiceLogisticsDetail::updateOrCreate(
            ['invoice_id' => $invoiceId], // The condition to find an existing record
            $payload                      // The new data to apply
        );
    }

   /**
     * CORE ACTION: Fetch Logistics Details using ONLY the Invoice ID
     * Safely reverse-checks ownership to prevent IDOR attacks.
     */
    public function getLogisticsByInvoiceOnly(string $userId, string $invoiceId): ?InvoiceLogisticsDetail
    {
       
        $invoice = SalesInvoice::where('invoice_id', $invoiceId)->first();
        
        if (!$invoice) {
            throw new Exception("Invoice not found.", 404);
        }
        $business = BusinessProfile::where('business_id', $invoice->business_id)
            ->where('user_id', $userId)
            ->first();
            
        if (!$business) {
            throw new Exception("Unauthorized: You do not have access to this invoice.", 403);
        }
        return InvoiceLogisticsDetail::where('invoice_id', $invoiceId)->first();
    }
}