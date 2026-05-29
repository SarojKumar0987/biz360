<?php

namespace App\Services;

use App\Models\LendersProfile;
use Illuminate\Pagination\LengthAwarePaginator;

class LenderService
{
    /**
     * Get a paginated list of lenders with dynamic search and filters.
     *
     * @param array $filters
     * @return LengthAwarePaginator
     */
    public function getLenderList(array $filters): LengthAwarePaginator
    {
        $query = LendersProfile::query();

        // 1. Search Logic (Matches Name, Code, or Bank Name)
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('lender_name', 'LIKE', "%{$search}%")
                    ->orWhere('lender_code', 'LIKE', "%{$search}%")
                    ->orWhere('bank_name', 'LIKE', "%{$search}%");
            });
        }

        // 2. Filter by Lender Type (FINTECH, BANK, NBFC, etc.)
        if (!empty($filters['lender_type'])) {
            $query->where('lender_type', $filters['lender_type']);
        }

        // 3. Authorization-based Visibility
        if ($filters['is_admin']) {
            // Admins can filter by active or inactive status if they pass the parameter
            if (isset($filters['is_active'])) {
                $query->where('is_active', $filters['is_active']);
            }
        } else {
            // Regular users ONLY ever see active lenders
            $query->where('is_active', 1);
        }

        // 4. Dynamic Pagination Limit (Default: 10, Max: 100 safeguard)
        $perPage = (int) ($filters['per_page'] ?? 10);
        if ($perPage <= 0) {
            $perPage = 10;
        }
        if ($perPage > 100) {
            $perPage = 100;
        }

        // Return the paginated results, sorted alphabetically by Lender Name
        return $query->orderBy('lender_name', 'asc')->paginate($perPage);
    }
}
