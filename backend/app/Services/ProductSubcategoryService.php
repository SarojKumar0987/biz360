<?php

namespace App\Services;

use App\Models\ProductSubcategory;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\UploadedFile;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Exception;

class ProductSubcategoryService
{
    public function upsert(array $data)
    {
        $id = $data['id'] ?? $data['subcategory_id'] ?? null;

        if ($id) {
            return DB::transaction(function () use ($id, $data) {
                return $this->update($id, $data);
            });
        }

        return DB::transaction(function () use ($data) {
            return $this->create($data);
        });
    }

    public function list(array $filters = [], array $with = [])
    {
        $query = ProductSubcategory::with($with);

        if (!empty($filters['search'])) {
            $search = '%' . trim($filters['search']) . '%';

            $query->where(function ($q) use ($search) {
                $q->where('subcategory_name', 'like', $search)
                    ->orWhere('description', 'like', $search)
                    ->orWhere('slug', 'like', $search);
            });
        }

        if (isset($filters['is_active'])) {
            $query->where('is_active', filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN));
        }

        if (!empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        $query->orderBy('sort_order', 'asc');

        if (!empty($filters['per_page'])) {
            return $query->paginate((int) $filters['per_page']);
        }

        return $query->get();
    }

    public function find(string $id, array $with = [])
    {
        $subcategory = ProductSubcategory::with($with)->find($id);

        if (!$subcategory) {
            throw new ModelNotFoundException("Product Subcategory not found.");
        }

        return $subcategory;
    }

    public function create(array $data)
    {
        $data['id'] = (string) Str::uuid();

        if (isset($data['icon_image']) && $data['icon_image'] instanceof UploadedFile) {
            $data['icon_image'] = $data['icon_image']->store('subcategories/icons', 'public');
        }

        $data['slug'] = $this->generateSlug($data['subcategory_name']);

        if (!isset($data['sort_order'])) {
            $data['sort_order'] = ((int) ProductSubcategory::max('sort_order') + 1);
        }

        return ProductSubcategory::create($data);
    }

    public function update(string $id, array $data)
    {
        $subcategory = ProductSubcategory::find($id);

        if (!$subcategory) {
            throw new ModelNotFoundException("Product Subcategory not found for update.");
        }

        if (isset($data['icon_image']) && $data['icon_image'] instanceof UploadedFile) {
            if ($subcategory->icon_image && Storage::disk('public')->exists($subcategory->icon_image)) {
                Storage::disk('public')->delete($subcategory->icon_image);
            }
            $data['icon_image'] = $data['icon_image']->store('subcategories/icons', 'public');
        }

        if (!empty($data['subcategory_name']) && $data['subcategory_name'] !== $subcategory->subcategory_name) {
            $data['slug'] = $this->generateSlug($data['subcategory_name'], $subcategory->id);
        }

        $subcategory->update($data);

        return $subcategory->fresh();
    }

    public function delete(string $id): bool
    {
        $subcategory = ProductSubcategory::withTrashed()->find($id);

        if (!$subcategory) {
            throw new ModelNotFoundException("Product Subcategory not found.");
        }

        DB::transaction(function () use ($subcategory) {
            try {
                if ($subcategory->icon_image && Storage::disk('public')->exists($subcategory->icon_image)) {
                    Storage::disk('public')->delete($subcategory->icon_image);
                }
            } catch (Exception $e) {
            }

            $subcategory->forceDelete();
        });

        return true;
    }

    private function generateSlug(string $name, ?string $ignoreId = null)
    {
        $slug = Str::slug($name);
        $query = ProductSubcategory::where('slug', $slug);

        if ($ignoreId) {
            $query->where('id', '!=', $ignoreId);
        }

        return $query->exists() ? $slug . '-' . time() : $slug;
    }
}
