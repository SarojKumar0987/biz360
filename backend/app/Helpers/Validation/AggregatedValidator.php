<?php

namespace App\Helpers\Validation;

use Illuminate\Support\Facades\Validator;

class AggregatedValidator
{
    /**
     * Validate AA URL generation request
     *
     * @param \Illuminate\Http\Request|array $request
     * @return true|string  Returns true if valid, or first error message
     */
    public static function validateGenerateUrl($request)
    {
        $input = is_array($request) ? $request : $request->all();

        // Trim all expected fields
        foreach (['phone', 'return_url', 'aa_name', 'institution_id'] as $field) {
            if (isset($input[$field])) {
                $input[$field] = trim($input[$field]);
            }
        }

        $rules = [
            'phone'          => 'required|digits:10',
            'return_url'     => 'required|url',
            'aa_name'        => 'required|string|max:255',
            'institution_id' => 'required|string|max:255',
        ];

        $messages = [
            'phone.required'       => 'Phone number is required.',
            'phone.digits'         => 'Phone number must be 10 digits.',
            'return_url.required'  => 'Return URL is required.',
            'return_url.url'       => 'Return URL must be a valid URL.',
            'aa_name.required'     => 'AA vendor name is required.',
            'aa_name.string'       => 'AA vendor name must be a string.',
            'aa_name.max'          => 'AA vendor name cannot exceed 255 characters.',
            'institution_id.required' => 'Institution ID is required.',
            'institution_id.string'   => 'Institution ID must be a string.',
            'institution_id.max'      => 'Institution ID cannot exceed 255 characters.',
        ];

        $validator = Validator::make($input, $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }


    /**
     * Validate bank account matching request
     */
    public static function validateBankAccountMatch($request)
    {
        // Trim inputs
        $request->merge([
            'account_no_full' => $request->account_no_full ? trim($request->account_no_full) : null,
        ]);

        // Validation rules
        $rules = [
            'account_no_full' => 'required|string|min:9|max:20',
        ];

        // Custom messages
        $messages = [
            'account_no_full.required' => 'Account number is required.',
            'account_no_full.min'      => 'Account number must be at least 9 characters.',
            'account_no_full.max'      => 'Account number cannot exceed 20 characters.',
        ];

        // Perform validation
        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function BusinessProof($request)
    {
        // Trim inputs if needed
        $request->merge([
            'remarks' => $request->remarks ? trim($request->remarks) : null,
        ]);

        // Validation rules
        $rules = [
            'gst_proof'     => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120', // max 5MB
            'account_proof' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120', // max 5MB
            'remarks'       => 'required|string|max:1000',
        ];

        // Custom messages
        $messages = [
            'gst_proof.required'     => 'GST proof is required.',
            'gst_proof.file'         => 'GST proof must be a valid file.',
            'gst_proof.mimes'        => 'GST proof must be a file of type: pdf, jpg, jpeg, png.',
            'gst_proof.max'          => 'GST proof cannot exceed 5MB.',
            'account_proof.required' => 'Account proof is required.',
            'account_proof.file'     => 'Account proof must be a valid file.',
            'account_proof.mimes'    => 'Account proof must be a file of type: pdf, jpg, jpeg, png.',
            'account_proof.max'      => 'Account proof cannot exceed 5MB.',
            'remarks.required'       => 'Remarks are required.',
            'remarks.string'         => 'Remarks must be a string.',
            'remarks.max'            => 'Remarks cannot exceed 1000 characters.',
        ];

        // Perform validation
        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}
