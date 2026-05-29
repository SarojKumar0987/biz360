<?php

namespace App\Helpers\Validation;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AdminValidator
{
    /**
     * Validate admin user creation input
     */ public static function createAdmin(Request $request)
    {
        // Trim inputs
        $request->merge([
            'name'        => $request->name ? trim($request->name) : null,
            'email'       => $request->email ? trim($request->email) : null,
            'phone'       => $request->phone ? trim($request->phone) : null,
            'designation' => $request->designation ? trim($request->designation) : null,
            'user_role'   => $request->user_role ? trim($request->user_role) : null,
            'department'  => $request->department ? trim($request->department) : null,
        ]);

        // Validation rules
        $rules = [
            'name'        => 'required|string|max:255',
            'email'       => 'required|email|max:255|unique:admin_users,email',
            'phone'       => 'required|string|max:20|unique:admin_users,phone',
            'designation' => 'nullable|string|max:255',
            'user_role'   => 'required|string',
            'department'  => 'nullable|string|max:255',
        ];

        // Custom messages
        $messages = [
            'name.required'       => 'Name is required.',
            'name.string'         => 'Name must be a valid string.',
            'name.max'            => 'Name cannot exceed 255 characters.',
            'email.required'      => 'Email is required.',
            'email.email'         => 'Invalid email format.',
            'email.max'           => 'Email cannot exceed 255 characters.',
            'email.unique'        => 'Email already exists.',
            'phone.unique'        => 'Phone number already exists.',
            'phone.max'           => 'Phone number cannot exceed 20 characters.',
            'designation.string'  => 'Designation must be a string.',
            'designation.max'     => 'Designation cannot exceed 255 characters.',
            'user_role.required'  => 'User role is required.',
            'department.string'   => 'Department must be a string.',
            'department.max'      => 'Department cannot exceed 255 characters.',
        ];

        // Perform validation
        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }


    public static function TwoFactoradmin($request)
    {
        // Trim inputs if needed
        $request->merge([
            'pin_hash' => $request->pin_hash ? trim($request->pin_hash) : null,
        ]);

        // Validation rules
        $rules = [
            'is_enabled_2fa' => 'required|boolean',
            'pin_hash'       => 'nullable|digits:6',
        ];

        // Custom messages
        $messages = [
            'is_enabled_2fa.required' => '2FA status is required.',
            'is_enabled_2fa.boolean'  => '2FA status must be true or false.',
            'pin_hash.digits'          => 'PIN must be exactly 6 digits.',
        ];

        // Perform validation
        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function verifyBusiness(Request $request)
    {
        $rules = [
            'status'  => 'required|in:success,failed',
            'remarks' => 'nullable|string|max:1000',
        ];

        $messages = [
            'status.required' => 'Verification status is required.',
            'status.in'       => 'Verification status must be either success or failed.',
            'remarks.string'  => 'Remarks must be a string.',
            'remarks.max'     => 'Remarks cannot exceed 1000 characters.',
        ];

        return Validator::make($request->all(), $rules, $messages);
    }
}
