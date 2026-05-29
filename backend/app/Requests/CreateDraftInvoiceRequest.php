<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateDraftInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'seller_customer_id' => ['required', 'exists:customers,customer_id'],
            'seller_info' => ['required', 'array'],
            'seller_info.customer_name' => ['required', 'string'],
            'seller_info.gstin' => ['nullable', 'string'],
            'seller_info.email' => ['nullable', 'email'],
            'seller_info.phone' => ['nullable', 'string'],
            'seller_info.bharat_connect_b2b_id' => ['nullable', 'string'],
            'seller_info.address' => ['required', 'array'],
            'seller_info.address.address_line_1' => ['required', 'string'],

            'invoice_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date', 'after_or_equal:invoice_date'],
            'credit_period_days' => ['nullable', 'integer', 'min:0'],
            'internal_note' => ['nullable', 'string', 'max:255'],
        ];
    }
}
