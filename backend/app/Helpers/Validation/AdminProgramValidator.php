<?php

namespace App\Helpers\Validation;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AdminProgramValidator
{
    public static function validateCreate(Request $request)
    {
        /** ---------------- Trim Inputs ---------------- */
        $request->merge([
            'program_code'        => trim($request->program_code),
            'program_name'        => trim($request->program_name),
            'program_type'        => trim($request->program_type),
            'custom_program_type' => $request->custom_program_type ? trim($request->custom_program_type) : null,
            'visibility'          => trim($request->visibility),
            'program_description' => trim($request->program_description),
            'program_status'      => trim($request->program_status),
            //'anchor_assignment'   => $request->anchor_assignment ? trim($request->anchor_assignment) : null,
            'terms_conditions'    => $request->terms_conditions ? trim($request->terms_conditions) : null,
            'start_date'          => trim($request->start_date),
            'end_date'            => $request->end_date ? trim($request->end_date) : null,
            'max_members'         => $request->max_members !== null ? trim($request->max_members) : null,
        ]);

        /** ---------------- Boolean Normalization ---------------- */
        $request->merge([
            'is_default_marketplace'   => self::convertToBoolean($request->input('is_default_marketplace')),
            'supports_invoice_financing' => self::convertToBoolean($request->input('supports_invoice_financing')),
            'auto_finance_on_invoice'     => self::convertToBoolean($request->input('auto_finance_on_invoice')),
             'is_financing_enabled'        => self::convertToBoolean($request->input('is_financing_enabled')),
           'is_promotion_enabled'        => self::convertToBoolean($request->input('is_promotion_enabled')),
          'is_incentive_enabled'        => self::convertToBoolean($request->input('is_incentive_enabled')),
          'show_leaderboard'            => self::convertToBoolean($request->input('show_leaderboard')),
           'is_exclusive_program'        => self::convertToBoolean($request->input('is_exclusive_program')),
        ]);

        /** ---------------- Rules ---------------- */
        $rules = [
            'program_code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('programs', 'program_code'),
            ],
            'program_name' => 'required|string|max:150',
            'program_type' => [
                'required',
                Rule::in(['MARKETPLACE','FINANCING','SUPPLY_CHAIN','PROMOTION','CUSTOM']),
            ],
            'custom_program_type' => 'nullable|string|max:100',
            'is_default_marketplace' => 'required|boolean',
            'visibility' => [
                'required',
                Rule::in(['PUBLIC', 'PRIVATE']),
            ],
            'program_description' => 'required|string',
            'program_logo' => 'nullable|file',
            'program_status' => [
                'required',
                Rule::in(['DRAFT','ACTIVE','PAUSED','CLOSED']),
            ],
            'start_date' => 'required|date',
            'end_date'   => 'nullable|date|after_or_equal:start_date',
             'anchor_type' => ['required', Rule::in(['BUSINESS','INDIVIDUAL'])],
            'anchor_id'   => 'required|uuid',
           // 'anchor_assignment' => 'nullable|string|max:150',
            'max_members'       => 'nullable|integer|min:1',
             'is_financing_enabled' => 'required|boolean',
        'is_promotion_enabled' => 'required|boolean',
        'is_incentive_enabled' => 'required|boolean',
        'show_leaderboard'     => 'required|boolean',
        'is_exclusive_program' => 'required|boolean',
              'program_config' => 'nullable|array',
            'program_highlights' => 'nullable|array',
            'terms_conditions'   => 'nullable|string',
            'lenders'            => 'nullable|array',
            'supports_invoice_financing' => 'required|boolean',
            'auto_finance_on_invoice'     => 'required|boolean',
        ];

        /** ---------------- Messages ---------------- */
        $messages = [
            'program_code.required' => 'Program code is required.',
            'program_code.unique'   => 'Program code already exists.',
             'anchor_type.required' => 'Anchor type is required.',
        'anchor_id.required'   => 'Anchor ID is required.',
        'anchor_id.uuid'       => 'Anchor ID must be valid UUID.',
            'program_code.max'      => 'Program code must not exceed 50 characters.',
            'program_name.required' => 'Program name is required.',
            'program_name.max'      => 'Program name must not exceed 150 characters.',
            'program_type.required' => 'Program type is required.',
            'program_type.in'       => 'Invalid program type selected.',
            'custom_program_type.max' => 'Custom program type must not exceed 100 characters.',
            'is_default_marketplace.required' => 'Default marketplace flag is required.',
            'is_default_marketplace.boolean'  => 'Default marketplace must be true or false.',
            'visibility.required' => 'Visibility is required.',
            'visibility.in'       => 'Visibility must be PUBLIC or PRIVATE.',
            'program_description.required' => 'Program description is required.',
            'program_status.required' => 'Program status is required.',
            'program_status.in'       => 'Invalid program status.',
            'start_date.required' => 'Start date is required.',
            'start_date.date'     => 'Start date must be a valid date.',
            'end_date.date' => 'End date must be a valid date.',
            'end_date.after_or_equal' => 'End date must be after or equal to start date.',
            'max_members.integer' => 'Max members must be a number.',
            'max_members.min'     => 'Max members must be at least 1.',
            'program_highlights.array' => 'Program highlights must be an array.',
            'lenders.array'            => 'Lenders must be an array.',
            'program_config.array'            => 'program_config must be an array.',
            'supports_invoice_financing.required' => 'Invoice financing support flag is required.',
            'supports_invoice_financing.boolean'  => 'Invoice financing flag must be true or false.',
            'auto_finance_on_invoice.required' => 'Auto finance on invoice flag is required.',
            'auto_finance_on_invoice.boolean'  => 'Auto finance on invoice must be true or false.',
            'is_financing_enabled.required' => 'Financing enabled flag is required.',
'is_financing_enabled.boolean'  => 'Financing enabled flag must be true or false.',

'is_promotion_enabled.required' => 'Promotion enabled flag is required.',
'is_promotion_enabled.boolean'  => 'Promotion enabled flag must be true or false.',

'is_incentive_enabled.required' => 'Incentive enabled flag is required.',
'is_incentive_enabled.boolean'  => 'Incentive enabled flag must be true or false.',

'show_leaderboard.required' => 'Show leaderboard flag is required.',
'show_leaderboard.boolean'  => 'Show leaderboard must be true or false.',

'is_exclusive_program.required' => 'Exclusive program flag is required.',
'is_exclusive_program.boolean'  => 'Exclusive program must be true or false.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }


    public static function validateSchemeCreate(Request $request)
    {
      $rules = [

        /** -------- Basic -------- */
        'scheme_id' => 'nullable|uuid|max:50',
        'program_id' => 'required|uuid',

        'scheme_name' => 'required|string|max:150',

        'scheme_type' => [
            'required',
            Rule::in(['FINANCING', 'CUSTOM'])
        ],

        'financing_type' => [
            'nullable',
            Rule::in(['BUYER', 'SELLER'])
        ],

        /** -------- Amount -------- */
        'min_amount' => 'nullable|numeric|min:0',
        'max_amount' => 'nullable|numeric|gte:min_amount',

        /** -------- Interest -------- */
        'interest_rate_start' => 'nullable|numeric|min:0|max:100',

        /** -------- Processing Fee -------- */
        'processing_fee_start' => 'nullable|numeric|min:0|max:100',

        /** -------- Tenure -------- */
        'tenure_months' => 'nullable|integer|min:1',

        /** -------- Lender -------- */
        'lender_id' => 'nullable|integer',
        'lender_type' => 'nullable|string|max:50',

        /** -------- Risk -------- */
        'risk_category' => 'nullable|string|max:50',

        /** -------- JSON Fields -------- */
        'eligibility' => 'nullable|array',
        'rules_json' => 'nullable|array',
        'media' => 'nullable|file',

        /** -------- Extra -------- */
        'version' => 'nullable|integer|min:1',
        'status' => 'nullable|string|max:20',
    ];

     $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function programInviteValidater(Request $request)
    {
         $rules = [

         'program_id'   => 'required|uuid|exists:programs,program_id',

    //'token'        => 'nullable|string|max:120|unique:program_invites,token',

    'email'        => 'nullable|email|max:255',

    'phone'        => 'nullable|string|max:20',

    'created_by'   => 'nullable|string',

    'expiry_date'  => 'nullable|date|after:now',

    'max_usage'    => 'nullable|integer|min:1',

    'used_count'   => 'nullable|integer|min:0',

    'auto_approve' => 'nullable|boolean',

    'status'       => 'nullable|in:ACTIVE,EXPIRED,DISABLED',
    ];

     $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    /** ---------------- Boolean Converter ---------------- */
    private static function convertToBoolean($value)
    {
        if ($value === 'true' || $value === true || $value === 1 || $value === '1') {
            return true;
        } elseif ($value === 'false' || $value === false || $value === 0 || $value === '0') {
            return false;
        }
        return null;
    }


}
