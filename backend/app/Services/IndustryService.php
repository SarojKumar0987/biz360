<?php

namespace App\Services;

use App\Models\Industry;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\UploadedFile;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Exception;

class IndustryService
{
    public function upsert(array $data)
    {
        $id = $data['id'] ?? $data['industry_id'] ?? null;

        return DB::transaction(function () use ($id, $data) {
            if ($id) {
                return $this->update($id, $data);
            }
            return $this->create($data);
        });
    }

    public function list(array $filters = [])
    {
        $query = Industry::with([
            'categories', 
            'categories.subcategories', 
            'categories.products'
        ]);

        // Global Search (Including deep nested relationships)
        if (!empty($filters['search'])) {
            $search = '%' . trim($filters['search']) . '%';

            $query->where(function ($q) use ($search) {
                $q->where('industry_name', 'like', $search)
                  ->orWhere('description', 'like', $search)
                  ->orWhere('slug', 'like', $search)
                  ->orWhereHas('categories', function ($categoryQuery) use ($search) {
                      $categoryQuery->where('category_name', 'like', $search)
                                    ->orWhere('description', 'like', $search)
                                    ->orWhere('slug', 'like', $search);
                  })
                  ->orWhereHas('categories.subcategories', function ($subcategoryQuery) use ($search) {
                      $subcategoryQuery->where('subcategory_name', 'like', $search)
                                       ->orWhere('description', 'like', $search)
                                       ->orWhere('slug', 'like', $search);
                  })
                  ->orWhereHas('categories.products', function ($productQuery) use ($search) {
                      $productQuery->where('product_name', 'like', $search)
                                   ->orWhere('description', 'like', $search)
                                   ->orWhere('slug', 'like', $search);
                  });
            });
        }

        if (isset($filters['is_active'])) {
            $query->where('is_active', filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN));
        }

        $query->orderBy('sort_order', 'asc');

        if (!empty($filters['per_page'])) {
            return $query->paginate((int) $filters['per_page']);
        }

        return $query->get();
    }

    public function find(string $id)
    {
        $industry = Industry::with(['categories', 'categories.subcategories', 'categories.products'])->find($id);
        
        if (!$industry) {
            throw new ModelNotFoundException("Industry with ID {$id} not found.");
        }
        
        return $industry;
    }

    public function create(array $data)
    {
        if (isset($data['icon']) && $data['icon'] instanceof UploadedFile) {
            $data['icon'] = $data['icon']->store('industries/icons', 'public');
        }

        if (isset($data['banner_image']) && $data['banner_image'] instanceof UploadedFile) {
            $data['banner_image'] = $data['banner_image']->store('industries/banners', 'public');
        }

        $data['slug'] = $this->generateSlug($data['industry_name']);
        $data['sort_order'] = $data['sort_order'] ?? ((int) Industry::max('sort_order') + 1);

        return Industry::create($data);
    }

    public function update(string $id, array $data)
    {
        $industry = Industry::find($id);

        if (!$industry) {
            throw new ModelNotFoundException("Industry with ID {$id} not found for update.");
        }

        if (isset($data['icon']) && $data['icon'] instanceof UploadedFile) {
            if ($industry->icon && Storage::disk('public')->exists($industry->icon)) {
                Storage::disk('public')->delete($industry->icon);
            }
            $data['icon'] = $data['icon']->store('industries/icons', 'public');
        }

        if (isset($data['banner_image']) && $data['banner_image'] instanceof UploadedFile) {
            if ($industry->banner_image && Storage::disk('public')->exists($industry->banner_image)) {
                Storage::disk('public')->delete($industry->banner_image);
            }
            $data['banner_image'] = $data['banner_image']->store('industries/banners', 'public');
        }

        if (!empty($data['industry_name']) && $data['industry_name'] !== $industry->industry_name) {
            $data['slug'] = $this->generateSlug($data['industry_name'], $industry->id);
        }

        $industry->update($data);

        return $industry->fresh();
    }

    public function delete(string $id): bool
    {
        $industry = Industry::withTrashed()->find($id);

        if (!$industry) {
            throw new ModelNotFoundException("Industry with ID {$id} not found for deletion.");
        }

        DB::transaction(function () use ($industry) {
            try {
                if ($industry->icon && Storage::disk('public')->exists($industry->icon)) {
                    Storage::disk('public')->delete($industry->icon);
                }
                if ($industry->banner_image && Storage::disk('public')->exists($industry->banner_image)) {
                    Storage::disk('public')->delete($industry->banner_image);
                }
            } catch (Exception $e) {
                // Ignore file deletion errors to ensure the DB record is still deleted
            }

            $industry->forceDelete();
        });

        return true;
    }

    private function generateSlug(string $name, ?string $ignoreId = null)
    {
        $slug = Str::slug($name);
        $query = Industry::where('slug', $slug);

        if ($ignoreId) {
            $query->where('id', '!=', $ignoreId);
        }

        return $query->exists() ? $slug . '-' . time() : $slug;
    }
}