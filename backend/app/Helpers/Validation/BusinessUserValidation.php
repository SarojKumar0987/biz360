<?php

namespace App\Helpers\Validation;

use Illuminate\Support\Facades\Validator;

class BusinessUserValidation
{
    public static function businessUser($request, $userId = null)
    {
        // Trim input
        $request->merge([
            'name'      => trim($request->name),
            'email'     => trim($request->email),
            'user_name' => trim($request->user_name),
        ]);

        $rules = [
            'name'      => 'required|string|max:150',
            'email'     => 'required|email|max:100',
            'user_name' => 'required|string|max:100|unique:business_user,user_name,' . $userId . ',user_id',
            'password'  => [
                'required',
                'string',
                'min:8',
                'regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/'
            ],
            'confirm_password' => 'required|same:password',
        ];

        $messages = [
            'name.required' => 'Name is required.',
            'email.required' => 'Email is required.',
            'email.email' => 'Please provide a valid email address.',
            'user_name.required' => 'Username is required.',
            'user_name.unique' => 'Username already exists. Please choose another one.',
            'password.required' => 'Password is required.',
            'password.min' => 'Password must be at least 8 characters.',
            'password.regex' => 'Password must contain uppercase, lowercase, and a number.',
            'confirm_password.required' => 'Confirm Password is required.',
            'confirm_password.same' => 'Confirm Password must match Password.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }



    public static function emailOtp($request)
    {
        // Trim input
        $request->merge([
            'email' => trim($request->email),
        ]);

        $rules = [
            'email' => 'required|email|max:100',
        ];

        $messages = [
            'email.required' => 'Email is required.',
            'email.email'    => 'Please provide a valid email address.',
            'email.max'      => 'Email cannot exceed 100 characters.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }


    public static function emailVerifyOtp($request)
    {
        // Trim input
        $request->merge([
            'otp' => trim($request->otp),
        ]);

        $rules = [
            'otp' => 'required|digits:6',
        ];

        $messages = [
            'otp.required' => 'OTP is required.',
            'otp.digits'   => 'OTP must be exactly 6 digits.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function validateOnboard($request)
    {
        $request->merge([
            'gstin'   => strtoupper(trim($request->gstin)),
        ]);

        $rules = [
            'gstin' => [
                'required',
                'string',
                'size:15',
                'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/',
            ],
        ];

        $messages = [
            'gstin.required'   => 'GSTIN is required.',
            'gstin.size'       => 'GSTIN must be exactly 15 characters long.',
            'gstin.regex'      => 'GSTIN format is invalid.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }


    public static function Businessprofile($request)
    {
        // Trim and normalize inputs
        $request->merge([
            'gstin' => trim($request->gstin),
            'email' => trim($request->email ?? ''),
            'mobile' => $request->mobile ? trim($request->mobile) : null,
        ]);

        // Ensure primary_address is an array
        $primaryAddress = is_array($request->primary_address) ? $request->primary_address : [];
        $request->merge(['primary_address' => $primaryAddress]);

        //Validation rules
        $rules = [
            'gstin' => [
                'required',
                'string',
                'size:15',
                'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/',
            ],
            'email' => 'required|email',
            'mobile' => 'nullable|digits_between:10,15',
            'primary_address' => 'required|array',
            'primary_address.address_line_1' => 'required|string',
            'primary_address.address_line_2' => 'nullable|string',
            'primary_address.address_line_3' => 'nullable|string',
            'primary_address.state' => 'required|string',
            'primary_address.city' => 'required|string',
            'primary_address.pin_code' => 'required|string',
        ];

        //Custom messages
        $messages = [
            'gstin.required' => 'GSTIN is required.',
            'gstin.size' => 'GSTIN must be exactly 15 characters.',
            'gstin.regex' => 'GSTIN format is invalid.',
            'email.required' => 'Email is required.',
            'email.email' => 'Please provide a valid email address.',
            'mobile.digits_between' => 'Mobile number must be between 10 and 15 digits.',
            'primary_address.required' => 'Primary address is required.',
            'primary_address.array' => 'Primary address must be an array.',
            'primary_address.address_line_1.required' => 'Address Line 1 is required.',
            'primary_address.address_line_2.string' => 'Address Line 2 must be a string.',
            'primary_address.address_line_3.string' => 'Address Line 3 must be a string.',
            'primary_address.state.required' => 'State is required.',
            'primary_address.city.required' => 'City is required.',
            'primary_address.pin_code.required' => 'Pin code is required.',
        ];

        //Run validator
        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }


    public static function industryProfile($request)
    {
        // Trim inputs if needed
        $request->merge([
            'industry_type' => $request->industry_type ? trim($request->industry_type) : null,
        ]);

        $rules = [
            'business_logo' => 'required|file|mimes:jpg,jpeg,png|max:5120',
            'industry_type' => 'required|string',
        ];

        // Custom messages
        $messages = [
            'business_logo.required' => 'Business logo is required.',
            'business_logo.file'     => 'Business logo must be a file.',
            'business_logo.mimes'    => 'Business logo must be a file of type: jpg, jpeg, png.',
            'business_logo.max'      => 'Business logo cannot exceed 5MB.',
            'industry_type.required' => 'Industry type is required.',
            'industry_type.string'   => 'Industry type must be a string.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function updateTwoFactor($request)
    {
        // Trim inputs if needed
        $request->merge([
            'pin_hash' => $request->pin_hash ? trim($request->pin_hash) : null,
        ]);

        // Validation rules
        $rules = [
            'is_enabled_2fa' => 'required|boolean',
            'pin_hash'       => 'nullable|string|size:6',
        ];

        // Custom messages
        $messages = [
            'is_enabled_2fa.required' => '2FA status is required.',
            'is_enabled_2fa.boolean'  => '2FA status must be true or false.',
            'pin_hash.string'          => 'PIN must be a string.',
            'pin_hash.size'            => 'PIN must be exactly 6 characters.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
    //validation for Add/update Admin Business profile
    public static function AdminBusinessprofile($request)
    {
        // Trim and normalize inputs
        $request->merge([
            'gstin' => trim($request->gstin),
            'email' => trim($request->email ?? ''),
            'mobile' => $request->mobile ? trim($request->mobile) : null,
        ]);

        //Validation rules
        $rules = [
            'gstin' => [
                'required',
                'string',
                'size:15',
                'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/',
            ],
            'email' => 'required|email',
            'mobile' => 'nullable|digits_between:10,15',
            'user_id' => 'required',
        ];

        //Custom messages
        $messages = [
            'gstin.required' => 'GSTIN is required.',
            'gstin.size' => 'GSTIN must be exactly 15 characters.',
            'gstin.regex' => 'GSTIN format is invalid.',
            'email.required' => 'Email is required.',
            'email.email' => 'Please provide a valid email address.',
            'mobile.digits_between' => 'Mobile number must be between 10 and 15 digits.',
            'user_id.required' => 'USER ID is required.',
        ];

        //Run validator
        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}
