<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Services\FinancingService;
use App\Models\FinancingRequest;
use App\Models\ExternalFinancedInvoice;
use App\Models\BusinessProfile;
use Exception;
use Illuminate\Support\Str;

class UserFinancingController extends Controller
{
    protected $financingService;

    public function __construct(FinancingService $financingService)
    {
        $this->financingService = $financingService;
    }

    private function verifyBusinessOwnership($userId, $businessId)
    {
        if (!Str::isUuid($businessId)) throw new Exception('Invalid Business ID format.');
        if (!BusinessProfile::where('business_id', $businessId)->where('user_id', $userId)->exists()) {
            throw new Exception('Unauthorized access to this business.');
        }
    }

    // --- LISTING WITH ADVANCED SEARCH & FILTERS (INTERNAL) ---
    public function index(Request $request, $businessId = null)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');

            $targetBusinessId = $businessId ?? $request->business_id;
            $perPage = $request->input('perPage', 10); // ALWAYS ON PAGINATION

            $query = FinancingRequest::with('invoice');
            $summaryQuery = FinancingRequest::query();

            // 1. Security Scope
            if ($targetBusinessId) {
                $this->verifyBusinessOwnership($user->user_id, $targetBusinessId);
                $query->where('business_id', $targetBusinessId);
                $summaryQuery->where('business_id', $targetBusinessId);
            } else {
                $userBusinessIds = BusinessProfile::where('user_id', $user->user_id)->pluck('business_id');
                $query->whereIn('business_id', $userBusinessIds);
                $summaryQuery->whereIn('business_id', $userBusinessIds);
            }

            // 2. Summary
            $summary = [
                'pending_requests'  => (clone $summaryQuery)->whereIn('request_status', ['requested', 'processing'])->count(),
                'approved_requests' => (clone $summaryQuery)->where('request_status', 'approved')->count(),
                'disbursed_loans'   => (clone $summaryQuery)->where('request_status', 'disbursed')->count(),
            ];

            // 3. Filters
            if ($request->filled('status')) $query->where('request_status', $request->status);
            if ($request->filled('request_id')) $query->where('request_id', $request->request_id);
            if ($request->filled('min_amount')) $query->where('requested_amount', '>=', $request->min_amount);
            if ($request->filled('max_amount')) $query->where('requested_amount', '<=', $request->max_amount);
            if ($request->filled('start_date')) $query->whereDate('created_at', '>=', $request->start_date);
            if ($request->filled('end_date')) $query->whereDate('created_at', '<=', $request->end_date);

            // 4. Case-Insensitive Omni-Search
            if ($request->filled('search')) {
                $search = strtolower(trim($request->search));
                $query->where(function ($q) use ($search) {
                    $q->whereRaw('LOWER(request_id) like ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(requested_amount) like ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(request_status) like ?', ["%{$search}%"])
                        ->orWhereHas('invoice', function ($subq) use ($search) {
                            $subq->whereRaw('LOWER(invoice_number) like ?', ["%{$search}%"])
                                ->orWhereRaw('LOWER(total_amount) like ?', ["%{$search}%"])
                                ->orWhereRaw('LOWER(buyer_info) like ?', ["%{$search}%"])
                                ->orWhereRaw('LOWER(seller_info) like ?', ["%{$search}%"]);
                        });
                });
            }

            // 5. Execute Pagination
            $sortBy = $request->input('sort_by', 'created_at');
            $sortOrder = $request->input('sort_order', 'desc');
            $requests = $query->orderBy($sortBy, $sortOrder)->paginate((int) $perPage);

            // 6. Clean Transformation & Appending Data
            $collection = $requests->getCollection();
            $bIds = $collection->pluck('business_id')->unique();
            $businesses = BusinessProfile::whereIn('business_id', $bIds)->get(['business_id', 'business_name', 'gstin'])->keyBy('business_id');

            $collection->transform(function ($req) use ($businesses) {
                $req->setAttribute('business_name', $businesses[$req->business_id]->business_name ?? null);
                $req->setAttribute('gstin', $businesses[$req->business_id]->gstin ?? null);
                $req->setAttribute('requested_by', 'Seller');

                $req->makeHidden(['processed_by_id', 'admin_remarks', 'processed_at', 'metadata', 'updated_at', 'deleted_at']);

                if ($req->invoice) {
                    $req->invoice->makeHidden([
                        'customer_id',
                        'easebuzz_invoice_id',
                        'easebuzz_synced_at',
                        'invoice_type',
                        'place_of_supply',
                        'credit_period_days',
                        'authorised_sign_details',
                        'invoice_meta_data',
                        'bank_details',
                        'total_discount',
                        'allow_manual_payment',
                        'allow_partial_payment',
                        'financing_lender_id',
                        'financing_status',
                        'last_action_at',
                        'cancelled_at',
                        'cancel_reason',
                        'invoice_source',
                        'invoice_locked',
                        'payment_route',
                        'internal_note',
                        'paid_amount',
                        'payment_status',
                        'created_at',
                        'updated_at'
                    ]);
                }
                return $req;
            });

            return HttpStatus::success('Financing requests fetched successfully.', [
                'summary' => $summary,
                'requests' => $requests->items(),
                'pagination' => [
                    'current_page' => $requests->currentPage(),
                    'last_page'    => $requests->lastPage(),
                    'per_page'     => $requests->perPage(),
                    'total'        => $requests->total(),
                ]
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError('Server error: ' . $e->getMessage());
        }
    }

    // --- LISTING WITH ADVANCED SEARCH & FILTERS (EXTERNAL) ---
    public function indexExternalFinanced(Request $request, $businessId = null)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');

            $targetBusinessId = $businessId ?? $request->business_id;
            $perPage = $request->input('perPage', 10); // ALWAYS ON PAGINATION

            $query = ExternalFinancedInvoice::with('invoice');
            $summaryQuery = ExternalFinancedInvoice::query();

            // 1. Security Scope
            if ($targetBusinessId) {
                $this->verifyBusinessOwnership($user->user_id, $targetBusinessId);
                $query->whereHas('invoice', fn($q) => $q->where('business_id', $targetBusinessId));
                $summaryQuery->whereHas('invoice', fn($q) => $q->where('business_id', $targetBusinessId));
            } else {
                $userBusinessIds = BusinessProfile::where('user_id', $user->user_id)->pluck('business_id');
                $query->whereHas('invoice', fn($q) => $q->whereIn('business_id', $userBusinessIds));
                $summaryQuery->whereHas('invoice', fn($q) => $q->whereIn('business_id', $userBusinessIds));
            }

            // 2. Summary
            $summary = [
                'active_loans_count'    => (clone $summaryQuery)->count(),
                'total_financed_amount' => (float) (clone $summaryQuery)->sum('financed_amount'),
            ];

            // 3. Filters
            if ($request->filled('external_id')) $query->where('id', $request->external_id);
            if ($request->filled('lender_id')) $query->where('lender_id', $request->lender_id);
            if ($request->filled('min_amount')) $query->where('financed_amount', '>=', $request->min_amount);
            if ($request->filled('max_amount')) $query->where('financed_amount', '<=', $request->max_amount);
            if ($request->filled('start_date')) $query->whereDate('created_at', '>=', $request->start_date);
            if ($request->filled('end_date')) $query->whereDate('created_at', '<=', $request->end_date);

            // 4. Case-Insensitive Omni-Search
            if ($request->filled('search')) {
                $search = strtolower(trim($request->search));
                $query->where(function ($q) use ($search) {
                    $q->whereRaw('LOWER(id) like ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(financed_amount) like ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(disbursement_reference_no) like ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(lender_bank_details) like ?', ["%{$search}%"])
                        ->orWhereHas('invoice', function ($subq) use ($search) {
                            $subq->whereRaw('LOWER(invoice_number) like ?', ["%{$search}%"])
                                ->orWhereRaw('LOWER(total_amount) like ?', ["%{$search}%"])
                                ->orWhereRaw('LOWER(buyer_info) like ?', ["%{$search}%"])
                                ->orWhereRaw('LOWER(seller_info) like ?', ["%{$search}%"]);
                        });
                });
            }

            // 5. Execute Pagination
            $sortBy = $request->input('sort_by', 'created_at');
            $sortOrder = $request->input('sort_order', 'desc');
            $requests = $query->orderBy($sortBy, $sortOrder)->paginate((int) $perPage);

            // 6. Clean Transformation & Appending Data
            $collection = $requests->getCollection();
            $bIds = $collection->pluck('invoice.business_id')->filter()->unique();
            $businesses = BusinessProfile::whereIn('business_id', $bIds)->get(['business_id', 'business_name', 'gstin'])->keyBy('business_id');

            $collection->transform(function ($req) use ($businesses) {
                $bId = $req->invoice->business_id ?? null;
                $req->setAttribute('business_name', $businesses[$bId]->business_name ?? null);
                $req->setAttribute('gstin', $businesses[$bId]->gstin ?? null);
                $req->setAttribute('requested_by', 'Seller');

                $req->makeHidden(['processed_by_id', 'admin_remarks', 'processed_at', 'metadata', 'updated_at', 'deleted_at']);

                if ($req->invoice) {
                    $req->invoice->makeHidden([
                        'customer_id',
                        'easebuzz_invoice_id',
                        'easebuzz_synced_at',
                        'invoice_type',
                        'place_of_supply',
                        'credit_period_days',
                        'authorised_sign_details',
                        'invoice_meta_data',
                        'bank_details',
                        'total_discount',
                        'allow_manual_payment',
                        'allow_partial_payment',
                        'financing_lender_id',
                        'financing_status',
                        'last_action_at',
                        'cancelled_at',
                        'cancel_reason',
                        'invoice_source',
                        'invoice_locked',
                        'payment_route',
                        'internal_note',
                        'paid_amount',
                        'payment_status',
                        'created_at',
                        'updated_at'
                    ]);
                }
                return $req;
            });

            return HttpStatus::success('External financing fetched successfully.', [
                'summary' => $summary,
                'external_requests' => $requests->items(),
                'pagination' => [
                    'current_page' => $requests->currentPage(),
                    'last_page'    => $requests->lastPage(),
                    'per_page'     => $requests->perPage(),
                    'total'        => $requests->total(),
                ]
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError('Server error: ' . $e->getMessage());
        }
    }

    // --- ACTION METHODS ---
    public function raiseInternalRequest(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate(['invoice_id' => 'required|uuid', 'business_id' => 'required|uuid', 'requested_amount' => 'required|numeric|min:1']);
            $this->verifyBusinessOwnership($user->user_id, $request->business_id);
            $data = $this->financingService->createInternalRequest($request->invoice_id, $request->business_id, $request->requested_amount, $user->user_id);
            return HttpStatus::created('Internal financing requested.', $data->toArray());
        } catch (Exception $e) {
            return HttpStatus::badRequest($e->getMessage());
        }
    }

    public function editInternalRequest(Request $request, $requestId)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate(['business_id' => 'required|uuid', 'requested_amount' => 'required|numeric|min:1']);
            $this->verifyBusinessOwnership($user->user_id, $request->business_id);
            $this->financingService->editInternalRequest($requestId, $request->business_id, $request->requested_amount);
            return HttpStatus::success('Request updated successfully.');
        } catch (Exception $e) {
            return HttpStatus::badRequest($e->getMessage());
        }
    }

    public function cancelRequest(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate(['request_id' => 'required|uuid', 'business_id' => 'required|uuid']);
            $this->verifyBusinessOwnership($user->user_id, $request->business_id);
            $this->financingService->cancelInternalRequest($request->request_id, $request->business_id);
            return HttpStatus::success('Request cancelled successfully.');
        } catch (Exception $e) {
            return HttpStatus::badRequest($e->getMessage());
        }
    }

    public function markExternalFinanced(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate([
                'invoice_id' => 'required|uuid', 
                'business_id' => 'required|uuid', 
                'lender_id' => 'nullable|uuid',
                'financed_amount' => 'required|numeric|min:1', 
                'interest_rate' => 'nullable|numeric',
                'tenure_days' => 'nullable|integer',
                'lender_bank_details' => 'nullable|array'
            ]);
            $this->verifyBusinessOwnership($user->user_id, $request->business_id);
            $this->financingService->markAsExternallyFinanced($request->invoice_id, $request->business_id, $request->all());
            return HttpStatus::success('Invoice marked as externally financed.');
        } catch (Exception $e) {
            return HttpStatus::badRequest($e->getMessage());
        }
    }

    public function editExternalRequest(Request $request, $externalId)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate([
                'business_id' => 'required|uuid',
                'lender_id' => 'nullable|uuid',
                'financed_amount' => 'nullable|numeric|min:1',
                'interest_rate' => 'nullable|numeric',
                'tenure_days' => 'nullable|integer',
                'lender_bank_details' => 'nullable|array'
            ]);
            $this->verifyBusinessOwnership($user->user_id, $request->business_id);
            $this->financingService->editExternalFinanced($externalId, $request->business_id, $request->all());
            return HttpStatus::success('External financing details updated.');
        } catch (Exception $e) {
            return HttpStatus::badRequest($e->getMessage());
        }
    }

    public function cancelExternalFinanced(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate(['external_id' => 'required|uuid', 'business_id' => 'required|uuid']);
            $this->verifyBusinessOwnership($user->user_id, $request->business_id);
            $this->financingService->cancelExternalFinanced($request->external_id, $request->business_id);
            return HttpStatus::success('External financing cancelled and invoice unlocked.');
        } catch (Exception $e) {
            return HttpStatus::badRequest($e->getMessage());
        }
    }
}
