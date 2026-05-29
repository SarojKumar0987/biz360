<?php

namespace App\Http\Controllers\Api\CommonDashboard;

use App\Helpers\Response\HttpStatus;
use App\Http\Controllers\Controller;
use App\Http\Traits\AuthenticatesBusiness;
use App\Services\ProductReviewService;
use Illuminate\Http\Request;

class ProductReviewController extends Controller
{
    use AuthenticatesBusiness;

    protected ProductReviewService $productReviewService;

    public function __construct(ProductReviewService $productReviewService)
    {
        $this->productReviewService = $productReviewService;
    }

    /**
     * Check admin authentication.
     */
    private function checkAdminAuth(Request $request)
    {
        $admin = $request->user('admin');

        if (!$admin) {
            return HttpStatus::unauthorized('Unauthorized admin.');
        }

        return $admin;
    }

    /**
     * List all reviews.
     */
    public function index(Request $request)
    {
        try {

            $filters = $request->only([
                'verification_status',
                'rating',
                'seller_business_id',
                'product_id'
            ]);

            $reviews = $this->productReviewService->getAllReviews($filters);

            return HttpStatus::success('Reviews fetched successfully', $reviews);
        } catch (\Throwable $e) {

            return HttpStatus::serverError($e);
        }
    }

    /**
     * Get single review.
     */
    public function show(Request $request, string $productreviewId)
    {
        try {

            // Check admin or business authentication
            $admin = $request->user('admin');

            if (!$admin) {

                $business = $this->AuthenticatedBusinessdata($request);

                if ($business instanceof \Illuminate\Http\JsonResponse) {
                    return $business;
                }
            }

            // Fetch single review by ID
            $review = $this->productReviewService->getReviewById($productreviewId);

            if (!$review) {
                return HttpStatus::notFound('Review not found');
            }

            return HttpStatus::success(
                'Review fetched successfully',
                $review->toArray()
            );
        } catch (\Throwable $e) {

            return HttpStatus::serverError($e);
        }
    }

    /**
     * Verify review.
     */
    public function verify(Request $request, string $productreviewId)
    {
        $auth = $this->checkAdminAuth($request);

        if ($auth instanceof \Illuminate\Http\JsonResponse) {
            return $auth;
        }

        $request->validate([
            'verification_status' => 'required|in:verified,not_verified',
        ]);

        try {

            $review = $this->productReviewService->verifyReview(
                $productreviewId,
                $request->verification_status
            );

            return HttpStatus::success('Review status updated successfully', $review->toArray());
        } catch (\Exception $e) {

            return HttpStatus::badRequest($e->getMessage());
        }
    }

    /**
     * Seller reviews.
     */
    public function sellerReviews(Request $request)
    {
        try {

            $business = $this->AuthenticatedBusinessdata($request);

            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $sellerBusinessId = $business->business_id;

            $filters = $request->only([
                'rating',
                'product_id',
                'buyer_business_id'
            ]);

            $reviews = $this->productReviewService->getSellerReviews($sellerBusinessId, $filters);

            return HttpStatus::success('Seller reviews fetched successfully', $reviews->toArray());
        } catch (\Throwable $e) {

            return HttpStatus::serverError($e);
        }
    }

    /**
     * Create review.
     */

    public function storeUpdate(Request $request)
    {
        try {

            /**
             * Authenticated Business Check
             */
            $business = $this->AuthenticatedBusinessdata($request);

            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $validated = $request->validate([
                'buyer_business_id'  => 'required|uuid|exists:business_profiles,business_id',
                'seller_business_id' => 'required|uuid|exists:business_profiles,business_id',
                'product_id'         => 'required|uuid|exists:products_catalog,id',
                'rating'             => 'required|integer|min:1|max:5',
                'description'        => 'nullable|string|max:2000',
            ]);

            if ($business->business_id !== $validated['buyer_business_id']) {
                return HttpStatus::forbidden(
                    'You are not authorized to create or update this review.'
                );
            }

            $existingReview = $this->productReviewService->findExistingReview(
                $validated['buyer_business_id'],
                $validated['seller_business_id'],
                $validated['product_id']
            );

            if ($existingReview) {

                $updateData = [
                    'rating'      => $validated['rating'],
                    'description' => $validated['description'] ?? null,
                ];

                $review = $this->productReviewService->updateReview(
                    $existingReview,
                    $updateData
                );

                return HttpStatus::success(
                    'Review updated successfully',
                    $review->toArray()
                );
            }

            $createData = [
                'buyer_business_id'   => $validated['buyer_business_id'],
                'seller_business_id'  => $validated['seller_business_id'],
                'product_id'          => $validated['product_id'],
                'rating'              => $validated['rating'],
                'description'         => $validated['description'] ?? null,
                'verification_status' => 'not_verified',
            ];

            $review = $this->productReviewService->createReview($createData);

            return HttpStatus::created(
                'Review created successfully',
                $review->toArray()
            );
        } catch (\Illuminate\Validation\ValidationException $e) {

            return HttpStatus::badRequest(
                'Validation failed',
                $e->errors()
            );
        } catch (\Throwable $e) {

            return HttpStatus::serverError($e);
        }
    }
}
