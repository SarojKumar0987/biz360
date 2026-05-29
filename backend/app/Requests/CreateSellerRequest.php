<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateSellerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'customer_name' => ['required', 'string', 'max:255'],
            'gstin' => ['nullable', 'string', 'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'bharat_connect_b2b_id' => ['nullable', 'string', 'max:100'],

            // Address fields
            'address.address_line_1' => ['required', 'string', 'max:255'],
            'address.address_line_2' => ['nullable', 'string', 'max:255'],
            'address.address_line_3' => ['nullable', 'string', 'max:255'],
            'address.city' => ['required', 'string', 'max:100'],
            'address.state' => ['required', 'string', 'max:100'],
            'address.pincode' => ['required', 'string', 'max:10'],
            'address.country' => ['required', 'string', 'max:50'],
            'address.address_type' => ['required', Rule::in(['BOTH', 'BILLING', 'SHIPPING'])],
        ];
    }

    public function messages(): array
    {
        return [
            'gstin.regex' => 'The GSTIN format is invalid.',
            'address.address_line_1.required' => 'Address Line 1 is required.',
            'address.city.required' => 'City is required.',
            'address.state.required' => 'State is required.',
            'address.pincode.required' => 'Pincode is required.',
            'address.country.required' => 'Country is required.',
        ];
    }
}
