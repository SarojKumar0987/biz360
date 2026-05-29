<?php

namespace App\Http\Controllers\Api\AdminDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Services\FinancingService;
use App\Models\FinancingRequest;
use App\Models\ExternalFinancedInvoice;
use App\Models\BusinessProfile;
use Exception;

class AdminFinancingController extends Controller
{
    protected $financingService;

    public function __construct(FinancingService $financingService)
    {
        $this->financingService = $financingService;
    }

    // --- LISTING WITH ADVANCED SEARCH & FILTERS (INTERNAL) ---
    public function index(Request $request, $businessId = null)
    {
        try {
            $admin = $request->user();
            if (!$admin) return HttpStatus::unauthorized('Unauthorized user.');

            $targetBusinessId = $businessId ?? $request->business_id;
            $perPage = $request->input('perPage', 10); // ALWAYS ON PAGINATION

            $summaryQuery = FinancingRequest::query();
            if ($targetBusinessId) $summaryQuery->where('business_id', $targetBusinessId);

            $summary = [
                'action_required' => (clone $summaryQuery)->where('request_status', 'requested')->count(),
                'in_processing'   => (clone $summaryQuery)->where('request_status', 'processing')->count(),
                'total_approved'  => (clone $summaryQuery)->where('request_status', 'approved')->count(),
            ];

            $query = FinancingRequest::with('invoice');

            // 1. Explicit Filters
            if ($targetBusinessId) $query->where('business_id', $targetBusinessId);
            if ($request->filled('status')) $query->where('request_status', $request->status);
            if ($request->filled('request_id')) $query->where('request_id', $request->request_id);
            if ($request->filled('min_amount')) $query->where('requested_amount', '>=', $request->min_amount);
            if ($request->filled('max_amount')) $query->where('requested_amount', '<=', $request->max_amount);
            if ($request->filled('start_date')) $query->whereDate('created_at', '>=', $request->start_date);
            if ($request->filled('end_date')) $query->whereDate('created_at', '<=', $request->end_date);

            // 2. Case-Insensitive Omni-Search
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

            // 3. Sorting (Admins get the special status-based priority sort by default)
            $sortBy = $request->input('sort_by', 'status_priority');
            $sortOrder = $request->input('sort_order', 'asc');

            if ($sortBy === 'status_priority') {
                $query->orderByRaw("FIELD(request_status, 'requested', 'processing', 'approved', 'disbursed', 'reject', 'cancelled')")
                    ->orderBy('created_at', 'asc');
            } else {
                $query->orderBy($sortBy, $sortOrder);
            }

            // Execute Pagination
            $requests = $query->paginate((int) $perPage);

            // 4. Clean Transformation & Appending Data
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
                    'total'        => $requests->total()
                ]
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError('Server error: ' . $e->getMessage());
        }
    }

    // --- LISTING WITH ADVANCED SEARCH & FILTERS (EXTERNAL) ---
    public function externalFinancedList(Request $request, $businessId = null)
    {
        try {
            $admin = $request->user();
            if (!$admin) return HttpStatus::unauthorized('Unauthorized user.');

            $targetBusinessId = $businessId ?? $request->business_id;
            $perPage = $request->input('perPage', 10); // ALWAYS ON PAGINATION

            $summaryQuery = ExternalFinancedInvoice::query();
            if ($targetBusinessId) {
                $summaryQuery->whereHas('invoice', fn($q) => $q->where('business_id', $targetBusinessId));
            }

            $summary = [
                'total_financed_amount'  => (float) (clone $summaryQuery)->sum('financed_amount'),
                'total_disbursed_amount' => (float) (clone $summaryQuery)->whereNotNull('disbursement_reference_no')->sum('financed_amount'),
            ];

            $query = ExternalFinancedInvoice::with('invoice');

            // 1. Explicit Filters
            if ($targetBusinessId) $query->whereHas('invoice', fn($q) => $q->where('business_id', $targetBusinessId));
            if ($request->filled('external_id')) $query->where('id', $request->external_id);
            if ($request->filled('lender_id')) $query->where('lender_id', $request->lender_id);
            if ($request->filled('min_amount')) $query->where('financed_amount', '>=', $request->min_amount);
            if ($request->filled('max_amount')) $query->where('financed_amount', '<=', $request->max_amount);
            if ($request->filled('start_date')) $query->whereDate('created_at', '>=', $request->start_date);
            if ($request->filled('end_date')) $query->whereDate('created_at', '<=', $request->end_date);

            // 2. Case-Insensitive Omni-Search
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

            // 3. Sorting
            $sortBy = $request->input('sort_by', 'created_at');
            $sortOrder = $request->input('sort_order', 'desc');
            $query->orderBy($sortBy, $sortOrder);

            // Execute Pagination
            $requests = $query->paginate((int) $perPage);

            // 4. Clean Transformation & Appending Data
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
                    'total'        => $requests->total()
                ]
            ]);
        } catch (Exception $e) {
            return HttpStatus::serverError('Server error: ' . $e->getMessage());
        }
    }

    // --- ACTION METHODS ---
    public function process(Request $request)
    {
        try {
            $admin = $request->user();
            if (!$admin) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate(['request_id' => 'required|uuid']);
            $this->financingService->processAdminRequest($request->request_id, $admin->admin_id);
            return HttpStatus::success('Ticket marked as processing.');
        } catch (Exception $e) {
            return HttpStatus::badRequest($e->getMessage());
        }
    }

    public function approve(Request $request)
    {
        try {
            $admin = $request->user();
            if (!$admin) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate([
                'request_id' => 'required|uuid', 
                'lender_id' => 'required|uuid', 
                'approved_amount' => 'required|numeric|min:1',
                'interest_rate' => 'nullable|numeric',
                'tenure_days' => 'nullable|integer',
                'lender_bank_details' => 'nullable|array'
            ]);
            $this->financingService->approveAdminRequest($request->request_id, $admin->admin_id, $request->all());
            return HttpStatus::success('Financing Approved successfully.');
        } catch (Exception $e) {
            return HttpStatus::serverError($e->getMessage());
        }
    }

    public function reject(Request $request)
    {
        try {
            $admin = $request->user();
            if (!$admin) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate(['request_id' => 'required|uuid', 'reason' => 'required|string|max:500']);
            $this->financingService->rejectAdminRequest($request->request_id, $admin->admin_id, $request->reason);
            return HttpStatus::success('Application rejected.');
        } catch (Exception $e) {
            return HttpStatus::badRequest($e->getMessage());
        }
    }

    public function disburse(Request $request)
    {
        try {
            $admin = $request->user();
            if (!$admin) return HttpStatus::unauthorized('Unauthorized user.');
            $request->validate(['request_id' => 'required|uuid', 'utr_number' => 'required|string']);
            $this->financingService->disburseAdminRequest($request->request_id, $admin->admin_id, $request->utr_number);
            return HttpStatus::success('Disbursement recorded successfully.');
        } catch (Exception $e) {
            return HttpStatus::badRequest($e->getMessage());
        }
    }
}
