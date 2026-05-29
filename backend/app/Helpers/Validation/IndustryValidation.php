<?php

namespace App\Helpers\Validation;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class IndustryValidation
{
    public static function validateUpsert(array $data)
    {
        // Extracts the ID whether you send 'id' or 'industry_id'
        $id = $data['id'] ?? $data['industry_id'] ?? null;

        $rules = [
            'id'            => 'nullable|string|uuid', 
            'industry_id'   => 'nullable|string|uuid', 
            
            'industry_name' => [
                'required',
                'string',
                'max:150',
                Rule::unique('industries', 'industry_name')
                    ->ignore($id, 'id') 
                    ->whereNull('deleted_at') 
            ],
            
            'description'   => 'nullable|string',
            'is_active'     => 'nullable|boolean',
            'sort_order'    => 'nullable|integer',
            'icon'          => 'nullable|image|mimes:jpeg,png,jpg,svg,webp|max:2048',
            'banner_image'  => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
        ];

        $messages = [
            'industry_name.unique' => 'An industry with this name already exists. Please choose a different name.',
        ];

        $validator = Validator::make($data, $rules, $messages);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }
}