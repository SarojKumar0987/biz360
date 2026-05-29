<?php

namespace App\Helpers\Validation;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CustomerValidator
{

    public static function validateCreateCustomer(Request $request)
    {
        $validator = Validator::make(
            $request->all(),
            [
                'customer_name'   => 'required|string|max:255',
                'email'           => 'required|email|max:255',
                'phone'           => 'required|string|max:15',
                'gstin'           => 'nullable|string|max:15',
                'address_line_1'  => 'required|string|max:255',
                'address_line_2'  => 'required|string|max:255',
                'address_line_3'  => 'nullable|string|max:255',
                'city'            => 'required|string|max:100',
                'state'           => 'required|string|max:100',
                'pincode'         => 'required|string|max:10',
                'country'         => 'nullable|string|max:100',
                'address_type'    => 'nullable|string|max:50',
            ],
            [
                'customer_name.required' => 'Customer name is required.',
                'customer_name.max' => 'Customer name must not exceed 255 characters.',
                'email.required' => 'Email address is required.',
                'email.email' => 'Please provide a valid email address.',
                'email.max' => 'Email must not exceed 255 characters.',
                'phone.required' => 'Phone number is required.',
                'phone.max' => 'Phone number must not exceed 15 characters.',
                'address_line_1.required' => 'Address Line 1 is required.',
                'address_line_1.max' => 'Address Line 1 must not exceed 255 characters.',
                'address_line_2.max' => 'Address Line 2 must not exceed 255 characters.',
                'address_line_3.max' => 'Address Line 3 must not exceed 255 characters.',
                'city.required' => 'City is required.',
                'city.max' => 'City must not exceed 100 characters.',
                'state.required' => 'State is required.',
                'state.max' => 'State must not exceed 100 characters.',
                'pincode.required' => 'Pincode is required.',
                'pincode.max' => 'Pincode must not exceed 10 characters.',
                'country.max' => 'Country must not exceed 100 characters.',
                'address_type.max' => 'Address type must not exceed 50 characters.',
            ]
        );

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function validateCreateDraft(Request $request, $business)
    {
        $validator = Validator::make($request->all(), [
            'program_id'                    => 'required|uuid|exists:programs,program_id',
            'invoice_number'                => 'required|string|max:50',
            'invoice_date'                  => 'required|date',
            'due_date'                      => 'nullable|date|after_or_equal:invoice_date',
            'credit_period'                 => 'nullable|integer|min:0',
            'customer_data'                 => 'required|array',
            'customer_data.customer_name'   => 'required|string|max:255',
            'customer_data.gstin'           => 'nullable|string|max:15',
            'customer_data.email'           => 'nullable|email|max:255',
            'customer_data.phone'           => 'nullable|string|max:15',
            'customer_data.b2b_id'          => 'nullable|string|max:100',
            'customer_data.easebuzz_id'     => 'nullable|string|max:100',
            'customer_data.customer_id'     => 'nullable|uuid|exists:customers,customer_id',
            'address'                       => 'required|array',
            'address.address_line_1'        => 'required|string|max:255',
            'address.address_line_2'        => 'nullable|string|max:255',
            'address.city'                  => 'required|string|max:100',
            'address.state'                 => 'required|string|max:100',
            'address.pincode'               => 'required|string|max:10',
            'address.address_type'          => 'nullable|string|in:billing,shipping,both',
        ], [
            // Program
            'program_id.required'           => 'Program ID is required.',
            'program_id.uuid'               => 'Program ID must be a valid UUID.',
            'program_id.exists'             => 'Selected program does not exist.',

            // Invoice
            'invoice_number.required'       => 'Invoice number is required.',
            'invoice_number.max'            => 'Invoice number must not exceed 50 characters.',
            'invoice_date.required'         => 'Invoice date is required.',
            'invoice_date.date'             => 'Invoice date must be a valid date.',
            'due_date.date'                 => 'Due date must be a valid date.',
            'due_date.after_or_equal'       => 'Due date must be after or equal to invoice date.',
            'credit_period.integer'         => 'Credit period must be an integer.',
            'credit_period.min'             => 'Credit period cannot be negative.',

            // Customer Data
            'customer_data.required'        => 'Customer data is required.',
            'customer_data.array'           => 'Customer data must be an array.',
            'customer_data.customer_name.required' => 'Customer name is required.',
            'customer_data.customer_name.max'      => 'Customer name must not exceed 255 characters.',
            'customer_data.gstin.max'       => 'GSTIN must not exceed 15 characters.',
            'customer_data.email.email'     => 'Please provide a valid email address.',
            'customer_data.email.max'       => 'Email must not exceed 255 characters.',
            'customer_data.phone.max'       => 'Phone number must not exceed 15 characters.',
            'customer_data.b2b_id.max'      => 'B2B ID must not exceed 100 characters.',
            'customer_data.easebuzz_id.max' => 'Easebuzz ID must not exceed 100 characters.',
            'customer_data.customer_id.uuid' => 'Customer ID must be a valid UUID.',
            'customer_data.customer_id.exists' => 'Selected customer does not exist.',

            // Address
            'address.required'              => 'Address is required.',
            'address.array'                 => 'Address must be an array.',
            'address.address_line_1.required' => 'Address line 1 is required.',
            'address.address_line_1.max'    => 'Address line 1 must not exceed 255 characters.',
            'address.address_line_2.max'    => 'Address line 2 must not exceed 255 characters.',
            'address.city.required'         => 'City is required.',
            'address.city.max'              => 'City must not exceed 100 characters.',
            'address.state.required'        => 'State is required.',
            'address.state.max'             => 'State must not exceed 100 characters.',
            'address.pincode.required'      => 'Pincode is required.',
            'address.pincode.max'           => 'Pincode must not exceed 10 characters.',
            'address.address_type.in'       => 'Address type must be one of: billing, shipping, both.',
        ]);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    /* =====================================================
     * CREATE INVOICE + CUSTOMER VALIDATION
     * ===================================================== */
    public static function validateCreate(Request $request, string $businessId)
    {
        /** ---------------- Normalize ---------------- */
        $request->merge([
            'program_id'     => self::trim($request->program_id),
            'invoice_number' => self::trim($request->invoice_number),
            'invoice_date'   => self::trim($request->invoice_date),
            'due_date'       => self::nullableTrim($request->due_date),
            'credit_period'  => self::nullableTrim($request->credit_period),
        ]);

        if ($request->has('customer_data')) {
            $request->merge([
                'customer_data' => self::trimArray($request->customer_data),
            ]);
        }

        if ($request->has('address')) {
            $request->merge([
                'address' => self::trimArray($request->address),
            ]);
        }

        /** ---------------- Rules ---------------- */
        $rules = [
            'program_id'         => 'required|exists:programs,program_id',
            'invoice_number'     => 'required|string|max:100|unique:sales_invoices,invoice_number,NULL,id,business_id,' . $businessId,
            'invoice_date'       => 'required|date',
            'due_date'           => 'nullable|date|after_or_equal:invoice_date',
            'credit_period'      => 'nullable|integer|min:0',
            'customer_data.customer_id'   => 'nullable|exists:customers,customer_id',
            'customer_data.customer_name' => 'required|string|max:255',
            'customer_data.gstin'         => 'required|string|size:15',
            'customer_data.email'         => 'nullable|email|max:255',
            'customer_data.phone'         => 'nullable|string|max:20',
            'customer_data.b2b_id'        => 'nullable|string|max:100',
            'customer_data.easebuzz_id'   => 'nullable|string|max:100',
            'address.address_id'     => 'nullable|exists:customer_addresses,address_id',
            'address.address_line_1' => 'required|string|max:255',
            'address.address_line_2' => 'required|string|max:255',
            'address.address_line_3' => 'nullable|string|max:255',
            'address.city'           => 'required|string|max:100',
            'address.state'          => 'required|string|max:100',
            'address.pincode'        => 'required|string|max:10',
            'address.country'        => 'required|string|max:50',
            'address.address_type'   => 'nullable|in:billing,shipping,both',
        ];

        /** ---------------- Messages ---------------- */
        $messages = [
            'program_id.required' => 'Program is required.',
            'program_id.exists'   => 'Selected program is invalid.',
            'invoice_number.required' => 'Invoice number is required.',
            'invoice_number.unique'   => 'Invoice number already exists for this business.',
            'customer_data.customer_name.required' => 'Customer name is required.',
            'customer_data.gstin.required' => 'Customer GSTIN is required.',
            'customer_data.gstin.size' => 'Customer GSTIN must be exactly 15 characters.',
            'customer_data.email.email' => 'Customer email must be valid.',
            'address.address_line_1.required' => 'Address line 1 is required.',
            'address.address_line_2.required' => 'Address line 2 is required.',
            'address.city.required' => 'City is required.',
            'address.state.required' => 'State is required.',
            'address.pincode.required' => 'Pincode is required.',
            'address.country.required' => 'Country is required.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    /* =====================================================
     * ADDRESS VALIDATION
     * ===================================================== */
    public static function validateAddress(Request $request)
    {
        // 🔹 Trim all inputs once
        $request->merge(self::trimArray($request->all()));

        $rules = [
            'address_line_1' => 'required|string|max:255',
            'address_line_2' => 'required|string|max:255',
            'address_line_3' => 'nullable|string|max:255',
            'city'           => 'required|string|max:100',
            'state'          => 'required|string|max:100',
            'pincode'        => 'required|string|max:20',
            'country'        => 'nullable|string|max:100',
            'address_type'   => 'nullable|in:billing,shipping,both',
        ];

        $messages = [
            'address_line_1.required' => 'Address line 1 is required.',
            'address_line_1.string'   => 'Address line 1 must be a string.',
            'address_line_1.max'      => 'Address line 1 cannot exceed 255 characters.',
            'address_line_2.required' => 'Address line 2 is required.',
            'address_line_2.string'   => 'Address line 2 must be a string.',
            'address_line_2.max'      => 'Address line 2 cannot exceed 255 characters.',
            'address_line_3.string'   => 'Address line 3 must be a string.',
            'address_line_3.max'      => 'Address line 3 cannot exceed 255 characters.',
            'city.required'           => 'City is required.',
            'city.string'             => 'City must be a string.',
            'city.max'                => 'City cannot exceed 100 characters.',
            'state.required'          => 'State is required.',
            'state.string'            => 'State must be a string.',
            'state.max'               => 'State cannot exceed 100 characters.',
            'pincode.required'        => 'Pincode is required.',
            'pincode.string'          => 'Pincode must be a string.',
            'pincode.max'             => 'Pincode cannot exceed 20 characters.',
            'country.string'          => 'Country must be a string.',
            'country.max'             => 'Country cannot exceed 100 characters.',
            'address_type.in'         => 'Address type must be either billing, shipping, or both.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }


    /* =====================================================
     * ITEM VALIDATION
     * ===================================================== */
    public static function validateItem(Request $request)
    {
        // Trim inputs once
        $request->merge([
            'inventory_id'    => self::nullableTrim($request->inventory_id),
            'invoice_item_id' => self::nullableTrim($request->invoice_item_id),
            'item_name'       => self::trim($request->item_name),
            'sku_item'        => self::trim($request->sku_item),
            'hsn_code'        => self::trim($request->hsn_code),
            'unit_of_measure' => self::trim($request->unit_of_measure),
            'discount_type'   => self::nullableTrim($request->discount_type),
            'tax_type'        => self::trim($request->tax_type),
        ]);

        $rules = [
            'inventory_id'    => 'nullable|uuid|exists:inventories,inventory_id',
            'invoice_item_id' => 'nullable|uuid|exists:invoice_items,invoice_item_id',
            'item_name'        => 'required|string|max:255',
            'sku_item'         => 'required|string|max:225',
            'hsn_code'         => 'required|string|max:20',
            'unit_price'       => 'required|numeric|min:0',
            'igst_rate'        => 'nullable|numeric|min:0',
            'cgst_rate'        => 'nullable|numeric|min:0',
            'sgst_rate'        => 'nullable|numeric|min:0',
            'unit_of_measure'  => 'required|string|max:50',
            'quantity'         => 'required|numeric|min:0.01',
            'discount_type'    => 'nullable|in:Amount,Percentage',
            'discount_amount'  => 'nullable|numeric|min:0',
            'tax_type'         => 'required|in:IGST,CGST_SGST',
            'total_amount'     => 'required|numeric|min:0',
            'igst_amount'      => 'required_if:tax_type,IGST|numeric|min:0',
            'cgst_amount'      => 'required_if:tax_type,CGST_SGST|numeric|min:0',
            'sgst_amount'      => 'required_if:tax_type,CGST_SGST|numeric|min:0',
        ];

        $messages = [
            'inventory_id.uuid'          => 'Inventory ID must be a valid UUID.',
            'inventory_id.exists'        => 'Inventory not found with provided inventory_id.',
            'invoice_item_id.uuid'       => 'Invoice Item ID must be a valid UUID.',
            'invoice_item_id.exists'     => 'Invoice item not found with provided invoice_item_id.',
            'item_name.required'         => 'Item name is required.',
            'item_name.string'           => 'Item name must be a string.',
            'item_name.max'              => 'Item name cannot exceed 255 characters.',
            'sku_item.required'          => 'Item SKU is required.',
            'sku_item.string'            => 'Item SKU must be a string.',
            'sku_item.max'               => 'Item SKU cannot exceed 225 characters.',
            'hsn_code.required'          => 'HSN code is required.',
            'hsn_code.string'            => 'HSN code must be a string.',
            'hsn_code.max'               => 'HSN code cannot exceed 20 characters.',
            'unit_price.required'        => 'Unit price is required.',
            'unit_price.numeric'         => 'Unit price must be a number.',
            'unit_price.min'             => 'Unit price cannot be negative.',
            'igst_rate.numeric'           => 'IGST rate must be numeric.',
            'igst_rate.min'               => 'IGST rate cannot be negative.',
            'cgst_rate.numeric'           => 'CGST rate must be numeric.',
            'cgst_rate.min'               => 'CGST rate cannot be negative.',
            'sgst_rate.numeric'           => 'SGST rate must be numeric.',
            'sgst_rate.min'               => 'SGST rate cannot be negative.',
            'unit_of_measure.required'   => 'Unit of measure is required.',
            'unit_of_measure.string'     => 'Unit of measure must be a string.',
            'unit_of_measure.max'        => 'Unit of measure cannot exceed 50 characters.',
            'quantity.required'          => 'Quantity is required.',
            'quantity.numeric'           => 'Quantity must be a number.',
            'quantity.min'               => 'Quantity must be at least 0.01.',
            'discount_type.in'           => 'Discount type must be either Amount or Percentage.',
            'discount_amount.numeric'    => 'Discount amount must be numeric.',
            'discount_amount.min'        => 'Discount amount cannot be negative.',
            'tax_type.required'          => 'Tax type is required.',
            'tax_type.in'                => 'Tax type must be IGST or CGST_SGST.',
            'total_amount.required'      => 'Total amount is required.',
            'total_amount.numeric'       => 'Total amount must be a number.',
            'total_amount.min'           => 'Total amount cannot be negative.',
            'igst_amount.required_if'    => 'IGST amount is required when tax type is IGST.',
            'igst_amount.numeric'        => 'IGST amount must be numeric.',
            'igst_amount.min'            => 'IGST amount cannot be negative.',
            'cgst_amount.required_if'    => 'CGST amount is required when tax type is CGST_SGST.',
            'cgst_amount.numeric'        => 'CGST amount must be numeric.',
            'cgst_amount.min'            => 'CGST amount cannot be negative.',
            'sgst_amount.required_if'    => 'SGST amount is required when tax type is CGST_SGST.',
            'sgst_amount.numeric'        => 'SGST amount must be numeric.',
            'sgst_amount.min'            => 'SGST amount cannot be negative.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }


    private static function trim($value)
    {
        return is_string($value) ? trim($value) : $value;
    }

    private static function nullableTrim($value)
    {
        return $value !== null && is_string($value) ? trim($value) : $value;
    }

    private static function trimArray(array $data): array
    {
        return array_map(fn($v) => is_string($v) ? trim($v) : $v, $data);
    }
}
