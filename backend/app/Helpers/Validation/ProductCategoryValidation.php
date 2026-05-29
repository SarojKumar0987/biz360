<?php

namespace App\Helpers\Validation;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class ProductCategoryValidation
{
    /**
     * Validation for Admins (Full access to all fields)
     */
    public static function validateAdminUpsert(array $data)
    {
        $id = $data['id'] ?? $data['category_id'] ?? null;

        $rules = [
            'id'            => 'nullable|string|uuid',
            'category_id'   => 'nullable|string|uuid',
            'industry_id'   => 'required|string|uuid|exists:industries,id',
            
            'category_name' => [
                'required',
                'string',
                'max:150',
                Rule::unique('product_categories', 'category_name')
                    ->ignore($id, 'id')
                    ->whereNull('deleted_at')
            ],
            
            'description'   => 'nullable|string',
            'is_active'     => 'nullable|boolean',
            'sort_order'    => 'nullable|integer',
            'icon_image'    => 'nullable|image|mimes:jpeg,png,jpg,svg,webp|max:2048', 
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
            'industry_id'   => 'required|string|uuid|exists:industries,id', 
            'category_name' => [
                'required',
                'string',
                'max:150',
                Rule::unique('product_categories', 'category_name')->whereNull('deleted_at')
            ],
        ];

        $validator = Validator::make($data, $rules);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }
}