<?php

namespace App\Helpers\Validation;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\UploadedFile;

class ProductCatalogValidation
{
    /**
     * Validate store request.
     */
    public static function validateStore(array $data): array
    {
        $rules = [
            'business_id'                 => 'required|string|exists:business_profiles,id',
            'name'                        => 'required|string|max:255',
            'description'                 => 'nullable|string',
            'item_type'                   => 'nullable|string|in:product,service',
            'industry_id'                 => 'nullable|string|exists:industries,id',
            'category_id'                 => 'nullable|string|exists:product_categories,id',
            'subcategory_id'              => 'nullable|string|exists:product_subcategories,id',
            'sku'                         => 'nullable|string|max:100|unique:products_catalog,sku',
            'barcode'                     => 'nullable|string|max:100',
            'unit'                        => 'nullable|string|max:50',
            'unit_value'                  => 'nullable|numeric|min:0',
            'allow_decimal_qty'           => 'nullable|boolean',
            'min_price'                   => 'nullable|numeric|min:0',
            'max_price'                   => 'nullable|numeric|min:0|gte:min_price',
            'price_type'                  => 'nullable|string|in:fixed,range',
            'display_price'               => 'nullable|numeric|min:0',
            'default_discount_percentage' => 'nullable|numeric|min:0|max:100',
            'gst_percentage'              => 'nullable|numeric|min:0|max:100',
            'tax_type'                    => 'nullable|string|max:50',
            'is_taxable'                  => 'nullable|boolean',
            'hsn_code'                    => 'nullable|string|max:50',
            'sac_code'                    => 'nullable|string|max:50',
            'cess_percentage'             => 'nullable|numeric|min:0|max:100',
            'price_includes_tax'          => 'nullable|boolean',
            'currency'                    => 'nullable|string|size:3',
            'stock_quantity'              => 'nullable|numeric|min:0',
            'moq'                         => 'nullable|numeric|min:0',
            'max_order_qty'               => 'nullable|numeric|min:0',
            'is_negotiable'               => 'nullable|boolean',
            'is_active'                   => 'nullable|boolean',
            'primary_image'               => 'nullable',
            'secondary_media'             => 'nullable|array',
            'attributes'                  => 'nullable|array',
            'tags'                        => 'nullable',
            'sort_order'                  => 'nullable|integer|min:0',
            'status'                      => 'nullable|string|max:50',
            'approval_status'             => 'nullable|string|in:pending,approved,rejected',
        ];

        /**
         * Primary Image Validation
         */
        if (
            isset($data['primary_image']) &&
            $data['primary_image'] instanceof UploadedFile
        ) {

            $rules['primary_image'] =
                'nullable|image|mimes:jpg,jpeg,png,svg,webp|max:2048';
        }

        /**
         * Secondary Media Validation
         */
        if (
            isset($data['secondary_media']) &&
            is_array($data['secondary_media'])
        ) {

            $rules['secondary_media.*'] =
                'file|mimes:jpg,jpeg,png,svg,webp,mp4,mov,avi,pdf|max:5120';
        }

        $validator = Validator::make($data, $rules, [
            'business_id.required' => 'Business is required.',
            'business_id.exists'   => 'Selected business does not exist.',
            'name.required' => 'Product name is required.',
            'name.max'      => 'Product name must not exceed 255 characters.',
            'item_type.in' => 'Item type must be product or service.',
            'industry_id.exists' => 'Selected industry does not exist.',
            'category_id.exists' => 'Selected category does not exist.',
            'subcategory_id.exists' => 'Selected subcategory does not exist.',
            'sku.unique' => 'SKU already exists.',
            'sku.max'    => 'SKU must not exceed 100 characters.',
            'barcode.max' => 'Barcode must not exceed 100 characters.',
            'unit.max' => 'Unit must not exceed 50 characters.',
            'min_price.numeric' => 'Minimum price must be numeric.',
            'max_price.gte'     => 'Maximum price must be greater than or equal to minimum price.',
            'price_type.in'     => 'Price type must be fixed or range.',
            'default_discount_percentage.max' => 'Discount percentage cannot exceed 100%.',
            'gst_percentage.max' => 'GST percentage cannot exceed 100%.',
            'cess_percentage.max' => 'CESS percentage cannot exceed 100%.',
            'currency.size' => 'Currency must be a 3-letter currency code.',
            'primary_image.image' => 'Primary image must be an image.',
            'primary_image.mimes' => 'Primary image must be jpg, jpeg, png, svg, or webp.',
            'primary_image.max'   => 'Primary image size must not exceed 2MB.',
            'secondary_media.array'   => 'Secondary media must be an array.',
            'secondary_media.*.mimes' => 'Secondary media must be jpg, jpeg, png, svg, webp, mp4, mov, avi, or pdf.',
            'secondary_media.*.max'   => 'Each secondary media file must not exceed 5MB.',
            'attributes.array' => 'Attributes must be an array.',
            'tags.array' => 'Tags must be an array.',
            'sort_order.integer' => 'Sort order must be an integer.',
            'sort_order.min'     => 'Sort order must be at least 0.',
            'approval_status.in' => 'Approval status must be pending, approved, or rejected.',
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }
}
