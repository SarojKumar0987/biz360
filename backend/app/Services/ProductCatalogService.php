<?php

namespace App\Services;

use App\Models\ProductsCatalog;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;

class ProductCatalogService
{
    /**
     * Get paginated list with filters.
     */
    public function list(array $filters = [])
    {
        $query = ProductsCatalog::with([
            'industry',
            'category',
            'subcategory',
            'business',
        ]);
        if (!empty($filters['search'])) {

            $search = '%' . trim($filters['search']) . '%';

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', $search)
                    ->orWhere('description', 'like', $search)
                    ->orWhere('sku', 'like', $search)
                    ->orWhere('barcode', 'like', $search)
                    ->orWhere('item_type', 'like', $search)
                    ->orWhere('unit', 'like', $search)
                    ->orWhere('hsn_code', 'like', $search)
                    ->orWhere('sac_code', 'like', $search)
                    ->orWhere('status', 'like', $search)
                    ->orWhere('approval_status', 'like', $search)
                    ->orWhereRaw("CAST(tags AS CHAR) LIKE ?", [$search])
                    ->orWhereRaw("CAST(attributes AS CHAR) LIKE ?", [$search])
                    ->orWhereHas('industry', function ($industryQuery) use ($search) {
                        $industryQuery->where('industry_name', 'like', $search)
                            ->orWhere('slug', 'like', $search);
                    })
                    ->orWhereHas('category', function ($categoryQuery) use ($search) {
                        $categoryQuery->where('category_name', 'like', $search)
                            ->orWhere('slug', 'like', $search);
                    })
                    ->orWhereHas('subcategory', function ($subcategoryQuery) use ($search) {
                        $subcategoryQuery->where('subcategory_name', 'like', $search)
                            ->orWhere('slug', 'like', $search);
                    })
                    ->orWhereHas('business', function ($businessQuery) use ($search) {
                        $businessQuery->where('business_name', 'like', $search)
                            ->orWhere('email', 'like', $search)
                            ->orWhere('phone', 'like', $search)
                            ->orWhere('industry_type', 'like', $search)
                            ->orWhere('primary_address', 'like', $search);
                    });
            });
        }

        // Filter by business_id
        if (!empty($filters['business_id'])) {
            $query->where('business_id', $filters['business_id']);
        }

        // Filter by category_id
        if (!empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        // Filter by subcategory_id
        if (!empty($filters['subcategory_id'])) {
            $query->where('subcategory_id', $filters['subcategory_id']);
        }

        // Filter by item_type
        if (!empty($filters['item_type'])) {
            $query->where('item_type', $filters['item_type']);
        }

        // Filter by is_active
        if (isset($filters['is_active'])) {

            $query->where(
                'is_active',
                filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN)
            );
        }

        // Filter by approval_status
        if (!empty($filters['approval_status'])) {
            $query->where('approval_status', $filters['approval_status']);
        }

        $query->latest();

        if (!empty($filters['per_page'])) {

            return $query->paginate((int) $filters['per_page']);
        }

        return $query->get();
    }

    /**
     * Find a single product by ID.
     */
    public function find(string $id)
    {
        return ProductsCatalog::find($id);
    }

    /**
     * Create a new product.
     */
    public function create(array $data)
    {
        if (
            isset($data['primary_image']) &&
            $data['primary_image'] instanceof UploadedFile
        ) {

            $data['primary_image'] = $data['primary_image']
                ->store(
                    'products_catalog/primary_images',
                    'public'
                );
        }

        if (
            isset($data['secondary_media']) &&
            is_array($data['secondary_media'])
        ) {

            $secondaryMediaPaths = [];

            foreach ($data['secondary_media'] as $media) {

                if ($media instanceof UploadedFile) {

                    $secondaryMediaPaths[] = $media->store(
                        'products_catalog/secondary_media',
                        'public'
                    );
                }
            }

            $data['secondary_media'] = $secondaryMediaPaths;
        }

        if (empty($data['sku'])) {

            do {
                $sku = 'PROD-' . strtoupper(Str::random(8));
            } while (
                ProductsCatalog::where('sku', $sku)->exists()
            );

            $data['sku'] = $sku;
        }

        $data['sort_order'] =
            $data['sort_order']
            ?? ((int) ProductsCatalog::max('sort_order') + 1);

        return ProductsCatalog::create($data);
    }

    /**
     * Update an existing product.
     */
    public function update(string $id, array $data)
    {
        $product = ProductsCatalog::find($id);

        if (!$product) {
            return null;
        }

        if (
            isset($data['primary_image']) &&
            $data['primary_image'] instanceof UploadedFile
        ) {
            if (
                $product->primary_image &&
                Storage::disk('public')->exists(
                    $product->primary_image
                )
            ) {

                Storage::disk('public')->delete(
                    $product->primary_image
                );
            }

            $data['primary_image'] = $data['primary_image']
                ->store(
                    'products_catalog/primary_images',
                    'public'
                );
        }

        /**
         * Update Secondary Media
         */
        if (
            isset($data['secondary_media']) &&
            is_array($data['secondary_media'])
        ) {

            if (!empty($product->secondary_media)) {

                foreach ($product->secondary_media as $oldMedia) {

                    if (
                        Storage::disk('public')->exists($oldMedia)
                    ) {

                        Storage::disk('public')->delete($oldMedia);
                    }
                }
            }

            $secondaryMediaPaths = [];

            foreach ($data['secondary_media'] as $media) {

                if ($media instanceof UploadedFile) {

                    $secondaryMediaPaths[] = $media->store(
                        'products_catalog/secondary_media',
                        'public'
                    );
                }
            }

            $data['secondary_media'] = $secondaryMediaPaths;
        }

        $product->update($data);

        return $product->fresh();
    }

    /**
     * Soft delete a product.
     */
    public function delete(string $id)
    {
        $product = ProductsCatalog::findOrFail($id);
        return $product->delete();
    }
}
