<?php

namespace App\Services;

use App\Models\BusinessReview;
use Illuminate\Support\Facades\DB;

class BusinessReviewService
{
    /**
     * Get all reviews with optional filters (admin only).
     */
    public function getAllReviews(array $filters = [])
    {
        $query = BusinessReview::with([
            'buyerBusiness:business_id,business_name',
            'sellerBusiness:business_id,user_id,business_name',
            'sellerBusiness.user:user_id,name'
        ]);

        if (!empty($filters['verification_status'])) {
            $query->where('verification_status', $filters['verification_status']);
        }

        if (!empty($filters['rating'])) {
            $query->where('rating', $filters['rating']);
        }

        if (!empty($filters['name'])) {
            $query->whereHas(
                'sellerBusiness.user',
                fn($q) =>
                $q->where('name', 'like', '%' . $filters['name'] . '%')
            );
        }

        if (!empty($filters['business_name'])) {
            $query->whereHas(
                'sellerBusiness',
                fn($q) =>
                $q->where('business_name', 'like', '%' . $filters['business_name'] . '%')
            );
        }

        $reviews = !empty($filters['per_page'])
            ? $query->latest()->paginate((int) $filters['per_page'])
            : $query->latest()->get();

        $response = [
            'total_reviews' => BusinessReview::count(),
            'reviews'       => $reviews,
        ];

        if (!empty($filters['verification_status'])) {

            $response['filtered_reviews_count'] = $query->count();
        } else {

            $response['verified_reviews'] = BusinessReview::where(
                'verification_status',
                'verified'
            )->count();

            $response['not_verified_reviews'] = BusinessReview::where(
                'verification_status',
                'not_verified'
            )->count();
        }

        return $response;
    }

    /**
     * Get a single review by ID.
     */
    public function getReviewById(string $businessreviewId)
    {
        return BusinessReview::with([
            'buyerBusiness',
            'sellerBusiness:business_id,user_id,business_name',
            'sellerBusiness.user:user_id,name'
        ])
            ->where('business_reviews_id', $businessreviewId)
            ->first();
    }

    /**
     * Admin verifies a review (sets verification_status to 'verified').
     *
     * @throws \Exception
     */
    public function verifyReview(string $businessreviewId, string $status)
    {
        $review = BusinessReview::where('business_reviews_id', $businessreviewId)->firstOrFail();

        $review->update([
            'verification_status' => $status
        ]);

        return $review->fresh();
    }

    /**
     * Get reviews visible to a specific seller.
     * Only reviews where seller_business_id matches AND verification_status = 'verified'.
     */
    public function getSellerReviews(string $sellerBusinessId, array $filters = [])
    {
        $query = BusinessReview::with([
            'buyerBusiness',
            'sellerBusiness:business_id,user_id,business_name',
            'sellerBusiness.user:user_id,name'
        ])
            ->whereHas('sellerBusiness', function ($q) use ($sellerBusinessId) {
                $q->where('user_id', $sellerBusinessId);
            })->latest();

        if (!empty($filters['rating'])) {
            $query->where('rating', $filters['rating']);
        }

        if (!empty($filters['verification_status'])) {
            $query->where('verification_status', $filters['verification_status']);
        }

        if (!empty($filters['buyer_business_id'])) {
            $query->where('buyer_business_id', $filters['buyer_business_id']);
        }

        return $query->get();
    }

    /**
     * Create a new review (optional).
     */
    public function createReview(array $data)
    {
        return DB::transaction(function () use ($data) {

            $review = BusinessReview::create($data);

            return $review->fresh();
        });
    }

    // Find existing review
    public function findExistingReview(int $buyerBusinessId, int $sellerBusinessId)
    {
        return BusinessReview::where([
            'buyer_business_id'  => $buyerBusinessId,
            'seller_business_id' => $sellerBusinessId
        ])->first();
    }

    // Update review
    public function updateReview(BusinessReview $review, array $data)
    {
        return DB::transaction(function () use ($review, $data) {

            $review->update($data);

            return $review->fresh();
        });
    }
}
