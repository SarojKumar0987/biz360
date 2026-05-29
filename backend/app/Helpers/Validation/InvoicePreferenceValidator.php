<?php

namespace App\Helpers\Validation;

use Illuminate\Support\Facades\Validator;

class InvoicePreferenceValidator
{
    public static function InvoicePreference($request)
    {
        $data = self::trimArray($request->all());

        // Decode HSN/SAC if sent as JSON string
        if (isset($data['hsn_sac']) && is_string($data['hsn_sac'])) {
            $decoded = json_decode($data['hsn_sac'], true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $data['hsn_sac'] = $decoded;
            }
        }

        // Decode bank_details if sent as JSON string
        if (isset($data['bank_details']) && is_string($data['bank_details'])) {
            $decoded = json_decode($data['bank_details'], true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $data['bank_details'] = $decoded;
            }
        }

        $request->merge($data);

        $rules = [
            'business_contact' => 'nullable|string|max:20',
            'business_email'   => 'nullable|email|max:100',
            'business_address' => 'nullable|string',
            'business_logo' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
            'invoice_prefix' => 'required|string|max:10',
            'invoice_number' => 'required|integer|min:1',
            'increment_invoice'  => 'required|boolean',
            'credit_period'      => 'required|integer|min:0',
            'calculate_due_date' => 'required|boolean',
            'backdated_invoice'  => 'required|boolean',
            'invoice_template' => 'required|integer',
            'paper_size'       => 'required|string|max:10',
            'qr_code'            => 'required|boolean',
            'eway_bill'          => 'required|boolean',
            'e_invoice'          => 'required|boolean',
            'tally_sync_enabled' => 'required|boolean',
            'hsn_sac'   => 'required|array|min:1',
            'hsn_sac.*' => 'string|exists:master_hsn_sac,hsn_sac',
            'bank_details' => 'nullable|array',
            'show_bank_details' => 'required|boolean',
            'payment_label'    => 'required|string|max:50',
            'terms_conditions' => 'required|string',
            'invoice_notes'    => 'required|string',
            'signatory_name'      => 'required|string|max:100',
            'show_signatory_name' => 'required|boolean',
            'show_signatory_sign' => 'required|boolean',
            'signatory_sign' => 'required_if:show_signatory_sign,1|file|mimes:jpg,jpeg,png|max:2048',
        ];

        $messages = [
            'business_contact.string' => 'Business contact must be a valid string.',
            'business_contact.max'    => 'Business contact must not exceed 20 characters.',
            'business_email.email' => 'Business email must be a valid email address.',
            'business_email.max'   => 'Business email must not exceed 100 characters.',
            'business_address.string' => 'Business address must be a valid string.',
            'business_logo.file'  => 'Business logo must be a valid file.',
            'business_logo.mimes' => 'Business logo must be JPG or PNG.',
            'business_logo.max'   => 'Business logo must not exceed 2 MB.',
            'invoice_prefix.required' => 'Invoice prefix is required.',
            'invoice_prefix.max'      => 'Invoice prefix must not exceed 10 characters.',
            'invoice_number.required' => 'Invoice number is required.',
            'invoice_number.integer'  => 'Invoice number must be a valid integer.',
            'invoice_number.min'      => 'Invoice number must be at least 1.',
            'increment_invoice.required' => 'Increment invoice option is required.',
            'increment_invoice.boolean'  => 'Increment invoice must be true or false.',
            'credit_period.required' => 'Credit period is required.',
            'credit_period.integer'  => 'Credit period must be a number.',
            'credit_period.min'      => 'Credit period cannot be negative.',
            'calculate_due_date.required' => 'Calculate due date option is required.',
            'calculate_due_date.boolean'  => 'Calculate due date must be true or false.',
            'backdated_invoice.required' => 'Backdated invoice option is required.',
            'backdated_invoice.boolean'  => 'Backdated invoice must be true or false.',
            'invoice_template.required' => 'Invoice template selection is required.',
            'invoice_template.integer'  => 'Invoice template must be a valid number.',
            'paper_size.required' => 'Paper size is required.',
            'paper_size.max'      => 'Paper size must not exceed 10 characters.',
            'qr_code.required'   => 'QR code option is required.',
            'qr_code.boolean'    => 'QR code option must be true or false.',
            'eway_bill.required' => 'E-way bill option is required.',
            'eway_bill.boolean'  => 'E-way bill option must be true or false.',
            'e_invoice.required' => 'E-invoice option is required.',
            'e_invoice.boolean'  => 'E-invoice option must be true or false.',
            'tally_sync_enabled.required' => 'Tally sync option is required.',
            'tally_sync_enabled.boolean'  => 'Tally sync option must be true or false.',
            'hsn_sac.required' => 'At least one HSN/SAC code is required.',
            'hsn_sac.array'    => 'HSN/SAC must be an array.',
            'hsn_sac.min'      => 'Please select at least one HSN/SAC code.',
            'hsn_sac.*.exists' => 'One or more selected HSN/SAC codes are invalid.',
            'bank_details.array' => 'Bank details must be a valid array.',
            'show_bank_details.required' => 'Show bank details option is required.',
            'show_bank_details.boolean'  => 'Show bank details must be true or false.',
            'payment_label.required' => 'Payment label is required.',
            'payment_label.max'      => 'Payment label must not exceed 50 characters.',
            'terms_conditions.required' => 'Terms and conditions are required.',
            'invoice_notes.required'    => 'Invoice notes are required.',
            'signatory_name.required' => 'Signatory name is required.',
            'signatory_name.max'      => 'Signatory name must not exceed 100 characters.',
            'show_signatory_name.required' => 'Show signatory name option is required.',
            'show_signatory_name.boolean'  => 'Show signatory name must be true or false.',
            'show_signatory_sign.required' => 'Show signatory signature option is required.',
            'show_signatory_sign.boolean'  => 'Show signatory signature must be true or false.',
            'signatory_sign.required_if' => 'Signatory signature is required when enabled.',
            'signatory_sign.file'        => 'Signatory signature must be a valid file.',
            'signatory_sign.mimes'       => 'Signatory signature must be JPG or PNG.',
            'signatory_sign.max'         => 'Signatory signature must not exceed 2 MB.',
        ];

        $validator = Validator::make($data, $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->all();
        }

        return true;
    }

    private static function trimArray(array $data): array
    {
        foreach ($data as $key => $value) {
            if (is_string($value)) {
                $data[$key] = trim($value);
            } elseif (is_array($value)) {
                $data[$key] = self::trimArray($value);
            }
        }
        return $data;
    }
}
