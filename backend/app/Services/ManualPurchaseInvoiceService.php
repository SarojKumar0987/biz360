<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\PurchaseInvoice;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ManualPurchaseInvoiceService
{
    public function searchSellers(string $searchTerm, string $buyerBusinessId)
    {
        return Customer::where(function ($query) use ($searchTerm) {
            $query->where('gstin', 'LIKE', "%{$searchTerm}%")
                  ->orWhere('bharat_connect_b2b_id', 'LIKE', "%{$searchTerm}%")
                  ->orWhere('customer_name', 'LIKE', "%{$searchTerm}%")
                  ->orWhere('email', 'LIKE', "%{$searchTerm}%")
                  ->orWhere('phone', 'LIKE', "%{$searchTerm}%");
        })
        ->with(['addresses' => function ($query) {
            $query->whereIn('address_type', ['BOTH', 'BILLING']);
        }])
        ->limit(20)
        ->get()
        ->map(function ($customer) {
            return [
                'customer_id' => $customer->customer_id,
                'customer_name' => $customer->customer_name,
                'gstin' => $customer->gstin,
                'email' => $customer->email,
                'phone' => $customer->phone,
                'bharat_connect_b2b_id' => $customer->bharat_connect_b2b_id,
                'address' => $customer->billingAddress?->toArray(),
            ];
        });
    }

    public function createOrUpdateSeller(array $data): array
    {
        DB::beginTransaction();
        try {
            // Check if seller exists by GSTIN or B2B ID
            $customer = null;

            if (!empty($data['gstin'])) {
                $customer = Customer::where('gstin', $data['gstin'])->first();
            }

            if (!$customer && !empty($data['bharat_connect_b2b_id'])) {
                $customer = Customer::where('bharat_connect_b2b_id', $data['bharat_connect_b2b_id'])->first();
            }

            if ($customer) {
                // Update existing customer (only editable fields)
                $customer->update([
                    'email' => $data['email'] ?? $customer->email,
                    'phone' => $data['phone'] ?? $customer->phone,
                ]);
            } else {
                // Create new customer
                $customer = Customer::create([
                    'business_id' => Str::uuid(),
                    'customer_name' => $data['customer_name'],
                    'gstin' => $data['gstin'] ?? null,
                    'email' => $data['email'] ?? null,
                    'phone' => $data['phone'] ?? null,
                    'bharat_connect_b2b_id' => $data['bharat_connect_b2b_id'] ?? null,
                ]);
            }

            // Handle address
            if (!empty($data['address'])) {
                $addressData = $data['address'];

                // Check if address exists for this customer
                $address = CustomerAddress::updateOrCreate(
                    [
                        'customer_id' => $customer->customer_id,
                        'address_type' => $addressData['address_type'] ?? 'BOTH',
                    ],
                    [
                        'address_line_1' => $addressData['address_line_1'],
                        'address_line_2' => $addressData['address_line_2'] ?? null,
                        'address_line_3' => $addressData['address_line_3'] ?? null,
                        'city' => $addressData['city'],
                        'state' => $addressData['state'],
                        'pincode' => $addressData['pincode'],
                        'country' => $addressData['country'] ?? 'India',
                        'address_type' => $addressData['address_type'] ?? 'BOTH',
                    ]
                );
            }

            DB::commit();

            return [
                'customer_id' => $customer->customer_id,
                'customer_name' => $customer->customer_name,
                'gstin' => $customer->gstin,
                'email' => $customer->email,
                'phone' => $customer->phone,
                'bharat_connect_b2b_id' => $customer->bharat_connect_b2b_id,
                'address' => $customer->billingAddress?->toArray() ?? $address->toArray(),
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function createDraftInvoice(string $buyerBusinessId, array $buyerInfo, array $data): PurchaseInvoice
    {
        DB::beginTransaction();
        try {
            // Create seller info snapshot
            $sellerInfo = $this->createSellerInfoSnapshot($data['seller_info']);

            // Create purchase invoice
            $invoice = PurchaseInvoice::create([
                'buyer_business_id' => $buyerBusinessId,
                'seller_customer_id' => $data['seller_customer_id'],
                'source_platform' => 'USER_CREATED',
                'invoice_date' => $data['invoice_date'] ?? now()->toDateString(),
                'due_date' => $data['due_date'] ?? null,
                'credit_period_days' => $data['credit_period_days'] ?? null,
                'seller_info' => $sellerInfo,
                'buyer_info' => $buyerInfo,
                'subtotal' => 0,
                'tax_amount' => 0,
                'total_amount' => 0,
                'payment_status' => 'UNPAID',
                'current_status' => 'DRAFT',
                'internal_note' => $data['internal_note'] ?? null,
                'inventory_posted' => false,
                'received_at' => now(),
                'last_action_at' => now(),
            ]);

            // Add lifecycle event
            $invoice->addLifecycleEvent(
                'DRAFT_CREATED',
                'BUYER',
                'Manual purchase invoice draft created'
            );

            DB::commit();

            return $invoice;

        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    private function createSellerInfoSnapshot(array $sellerData): array
    {
        return [
            'customer_id' => $sellerData['customer_id'] ?? null,
            'customer_name' => $sellerData['customer_name'],
            'gstin' => $sellerData['gstin'] ?? null,
            'email' => $sellerData['email'] ?? null,
            'phone' => $sellerData['phone'] ?? null,
            'bharat_connect_b2b_id' => $sellerData['bharat_connect_b2b_id'] ?? null,
            'address' => $sellerData['address'],
            'snapshot_at' => now()->toISOString(),
        ];
    }
}
