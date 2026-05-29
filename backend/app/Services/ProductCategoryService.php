<?php

namespace App\Services;

use App\Models\ProductCategory;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\UploadedFile;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Exception;

class ProductCategoryService
{
    public function upsert(array $data)
    {
        $id = $data['id'] ?? $data['category_id'] ?? null;

        return DB::transaction(function () use ($id, $data) {
            if ($id) {
                return $this->update($id, $data);
            }
            return $this->create($data);
        });
    }

    public function list(array $filters = [])
    {
        // Notice 'industry:id,industry_name' to optimize the JSON response
        $query = ProductCategory::with([
            'industry:id,industry_name'
        ]);

        // Deep Search (Name, Desc, Slug, Subcategories, Products)
        if (!empty($filters['search'])) {
            $search = '%' . trim($filters['search']) . '%';

            $query->where(function ($q) use ($search) {
                $q->where('category_name', 'like', $search)
                    ->orWhere('description', 'like', $search)
                    ->orWhere('slug', 'like', $search)
                    ->orWhereHas('subcategories', function ($subQ) use ($search) {
                        $subQ->where('subcategory_name', 'like', $search);
                    })
                    ->orWhereHas('products', function ($prodQ) use ($search) {
                        $prodQ->where('product_name', 'like', $search);
                    });
            });
        }

        // Active filter
        if (isset($filters['is_active'])) {
            $query->where('is_active', filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN));
        }

        // Industry Filter
        if (!empty($filters['industry_id'])) {
            $query->where('industry_id', $filters['industry_id']);
        }

        $query->orderBy('sort_order', 'asc');

        if (!empty($filters['per_page'])) {
            return $query->paginate((int) $filters['per_page']);
        }

        return $query->get();
    }

    public function find(string $id)
    {
        // Optimized relationships here as well
        $category = ProductCategory::with([
            'industry:id,industry_name',
            'subcategories',
            'products'
        ])->find($id);

        if (!$category) {
            throw new ModelNotFoundException("Product Category not found.");
        }

        return $category;
    }

    public function create(array $data)
    {
        // Handle image upload
        if (isset($data['icon_image']) && $data['icon_image'] instanceof UploadedFile) {
            $data['icon_image'] = $data['icon_image']->store('categories/icons', 'public');
        }

        // Generate unique slug
        $data['slug'] = $this->generateSlug($data['category_name']);

        // Auto-increment sort_order if not provided
        if (!isset($data['sort_order'])) {
            $data['sort_order'] = ((int) ProductCategory::max('sort_order') + 1);
        }

        return ProductCategory::create($data);
    }

    public function update(string $id, array $data)
    {
        $category = ProductCategory::find($id);

        if (!$category) {
            throw new ModelNotFoundException("Product Category not found for update.");
        }

        // Handle image update
        if (isset($data['icon_image']) && $data['icon_image'] instanceof UploadedFile) {
            // Delete old image from storage if it exists
            if ($category->icon_image && Storage::disk('public')->exists($category->icon_image)) {
                Storage::disk('public')->delete($category->icon_image);
            }
            $data['icon_image'] = $data['icon_image']->store('categories/icons', 'public');
        }

        // Update slug only if name changes
        if (!empty($data['category_name']) && $data['category_name'] !== $category->category_name) {
            $data['slug'] = $this->generateSlug($data['category_name'], $category->id);
        }

        $category->update($data);

        return $category->fresh();
    }

    public function delete(string $id): bool
    {
        $category = ProductCategory::withTrashed()->find($id);

        if (!$category) {
            throw new ModelNotFoundException("Product Category not found.");
        }

        DB::transaction(function () use ($category) {
            // Delete image from storage
            try {
                if ($category->icon_image && Storage::disk('public')->exists($category->icon_image)) {
                    Storage::disk('public')->delete($category->icon_image);
                }
            } catch (Exception $e) {
                // Fail silently if file deletion fails but keep deleting the record
            }

            // Force delete removes it permanently. If you want soft deletes only, 
            // change this to $category->delete(); and remove the image deletion logic.
            $category->forceDelete();
        });

        return true;
    }

    private function generateSlug(string $name, ?string $ignoreId = null)
    {
        $slug = Str::slug($name);
        $query = ProductCategory::where('slug', $slug);

        if ($ignoreId) {
            $query->where('id', '!=', $ignoreId);
        }

        return $query->exists() ? $slug . '-' . time() : $slug;
    }
}
