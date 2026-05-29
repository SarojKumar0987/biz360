<?php

namespace App\Helpers\Validation;

use Illuminate\Support\Facades\Validator;

class PurchaseInvoiceValidator
{
    public static function create($request)
    {
        return Validator::make($request->all(), [
            'buyer_business_id' => 'required|exists:business_profiles,business_id',
                'purchase_invoice_id' => 'nullable|exists:purchase_invoices,purchase_invoice_id',

        'purchase_invoice_number' => 'required|string|max:50|unique:purchase_invoices,purchase_invoice_number,'
            . $request->purchase_invoice_id . ',purchase_invoice_id',


            'invoice_date' => 'required|date',

            'due_date' => 'nullable|date|after_or_equal:invoice_date',

            'credit_period_days' => 'nullable|integer|min:0',
'seller_info' => 'required|array',
            // 'seller_customer_id' => 'nullable|exists:customers,customer_id',

            'source_platform' => 'nullable|in:BHARAT_CONNECT,BIZHUBINDIA,MANUAL',

            // 'subtotal' => 'required|numeric|min:0',

            // 'tax_amount' => 'required|numeric|min:0',
            'internal_note' => 'nullable|string|max:500',
            'inventory_posted' => 'nullable|boolean',
            'total_amount' => 'nullable|numeric|min:0',
              'rejection_reason' =>
                'required_if:current_status,REJECTED|string|min:5|max:500',

        ]);
    }
public static function StoreItems($request)
{
    return Validator::make($request->all(), [
         'business_id' => 'required|exists:business_profiles,business_id',
        'purchase_invoice_id' => 'required|exists:purchase_invoices,purchase_invoice_id',

        'item' => 'required|array',

        'item.purchase_invoice_item_id' => 'nullable|exists:purchase_invoice_items,purchase_invoice_item_id',

        'item.item_name' => 'required|string|max:255',
        'item.hsn_code' => 'nullable|string|max:20',
        'item.quantity' => 'required|numeric|min:0.01',
        'item.unit_price' => 'required|numeric|min:0',

        'item.igst_rate' => 'nullable|numeric|min:0|max:100',
        'item.cgst_rate' => 'nullable|numeric|min:0|max:100',
        'item.sgst_rate' => 'nullable|numeric|min:0|max:100',

        'item.unit_of_measure' => 'nullable|string|max:50',

        'item.discount_type' => 'nullable|in:Percentage,Amount',
        'item.discount_amount' => 'nullable|numeric|min:0',

        'item.tax_type' => 'nullable|in:IGST,CGST_SGST',
        'item.igst_amount' => 'nullable|numeric|min:0',
        'item.cgst_amount' => 'nullable|numeric|min:0',
        'item.sgst_amount' => 'nullable|numeric|min:0',

        'item.total_amount' => 'required|numeric|min:0',
    ]);
}


public static function updateItems($request)
    {
        return Validator::make($request->all(), [

        'quantity' => 'required|numeric|min:0.01',
        'unit_price' => 'required|numeric|min:0',
        'discount_type' => 'nullable|in:Amount,Percentage',
        'discount_amount' => 'nullable|numeric|min:0',
        'tax_type' => 'nullable|in:IGST,CGST_SGST',
        'igst_amount' => 'nullable|numeric|min:0',
        'cgst_amount' => 'nullable|numeric|min:0',
        'sgst_amount' => 'nullable|numeric|min:0',
        'total_amount' => 'required|numeric|min:0'
    ]);

    }
}
