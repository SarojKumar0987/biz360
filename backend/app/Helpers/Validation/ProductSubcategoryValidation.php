<?php

namespace App\Helpers\Validation;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class ProductSubcategoryValidation
{
    /**
     * Validation for Admins (Full access to all fields)
     */
    public static function validateAdminUpsert(array $data)
    {
        $id = $data['id'] ?? $data['subcategory_id'] ?? null;

        $rules = [
            'id'               => 'nullable|string|uuid',
            'subcategory_id'   => 'nullable|string|uuid',
            'category_id'      => 'required|string|uuid|exists:product_categories,id',

            'subcategory_name' => [
                'required',
                'string',
                'max:150',
                Rule::unique('product_subcategories', 'subcategory_name')
                    ->ignore($id, 'id')
                    ->whereNull('deleted_at')
            ],

            'description'      => 'nullable|string',
            'is_active'        => 'nullable|boolean',
            'sort_order'       => 'nullable|integer',
            'icon_image'       => 'nullable|image|mimes:jpeg,png,jpg,svg,webp|max:2048',
        ];

        $validator = Validator::make($data, $rules);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }

    /**
     * Validation for Users/Businesses (Restricted payload)
     */
    public static function validateBusinessCreate(array $data)
    {
        $rules = [
            'category_id'      => 'required|string|uuid|exists:product_categories,id',
            'subcategory_name' => [
                'required',
                'string',
                'max:150',
                Rule::unique('product_subcategories', 'subcategory_name')->whereNull('deleted_at')
            ],
        ];

        $validator = Validator::make($data, $rules);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }
}
