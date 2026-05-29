<?php

namespace App\Http\Controllers\Api\UserDashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Models\{MasterHsnSac, InvoicePreference, MasterState};
use App\Helpers\Validation\InvoicePreferenceValidator;
use Illuminate\Support\Facades\{Storage, Log};
use Exception;
use App\Http\Traits\AuthenticatesBusiness;

class InvoicePreferenceController extends Controller
{
    use AuthenticatesBusiness;
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        try {
            /** Auth */
            $user = $request->user();

            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }

            /** Pagination check */
            $usePagination = $request->has('page') && $request->has('perPage');

            /** Filters */
            $businessName      = trim($request->input('business_name'));
            $primaryEmail      = trim($request->input('primary_email'));
            $gstin             = trim($request->input('gstin'));
            $businessContact   = trim($request->input('business_contact'));
            $placeOfSupply     = trim($request->input('place_of_supply'));

            /** Base Query */
            $query = InvoicePreference::query();

            /** Apply Filters */
            if ($businessName) {
                $query->where('business_name', 'like', "%{$businessName}%");
            }

            if ($primaryEmail) {
                $query->where('primary_email', 'like', "%{$primaryEmail}%");
            }

            if ($gstin) {
                $query->where('gstin', 'like', "%{$gstin}%");
            }

            if ($businessContact) {
                $query->where('business_contact', 'like', "%{$businessContact}%");
            }

            if ($placeOfSupply) {
                $query->where('place_of_supply', 'like', "%{$placeOfSupply}%");
            }

            /** Pagination or Full List */
            if ($usePagination) {
                $invoicePreferences = $query->paginate((int) $request->perPage);
            } else {
                $invoicePreferences = $query->get();
            }

            if ($invoicePreferences->isEmpty()) {
                return HttpStatus::success('No invoice preferences found.', []);
            }

            return HttpStatus::success(
                'Invoice preference details retrieved successfully.',
                $invoicePreferences->toArray()
            );
        } catch (Exception $e) {
            Log::error('Error retrieving invoice preferences', [
                'message' => $e->getMessage(),
                'admin_id' => $user?->admin_id,
            ]);
            return HttpStatus::serverError(
                'Something went wrong: ' . $e->getMessage()
            );
        }
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            // Trim inputs
            $data = $this->trimArray($request->all());
            $request->merge($data);

            // Validate request
            $validation = InvoicePreferenceValidator::InvoicePreference($request);
            if ($validation !== true) {
                return HttpStatus::badRequest(implode(' | ', $validation));
            }

            // Prevent duplicates
            if (InvoicePreference::where('business_id', $businessId)->exists()) {
                return HttpStatus::conflict('Invoice preference already exists. Please update it.');
            }

            // Determine place of supply
            $gstin = $request->gstin ?? $business->gstin;
            $placeOfSupply = null;
            if ($gstin && strlen($gstin) >= 2) {
                $stateCode = substr($gstin, 0, 2);

                $state = MasterState::where('gst_code', $stateCode)
                    ->where('is_active', true)
                    ->first();

                $placeOfSupply = $state ? $state->state_name : null;
            }

            // Handle business logo
            $businessLogoPath = null;
            if ($request->hasFile('business_logo')) {
                $businessLogoPath = $request->file('business_logo')->store(
                    "business_logo/{$business->business_id}",
                    'public'
                );
            }

            // Create invoice preference
            $invoicePreference = InvoicePreference::create([
                'business_id'         => $businessId,
                'business_name'       => $business->business_name,
                'gstin'               => $gstin,
                'place_of_supply'     => $placeOfSupply,
                'business_contact'    => $request->business_contact ?? $business->bank_linked_mobile,
                'business_email'      => $request->business_email ?? $business->primary_email,
                'business_address'    => $request->business_address ?? $business->primary_address,
                'business_logo'       => $businessLogoPath,
                'invoice_prefix'      => $request->invoice_prefix,
                'invoice_number'      => $request->invoice_number,
                'increment_invoice'   => $request->increment_invoice ?? false,
                'credit_period'       => $request->credit_period,
                'calculate_due_date'  => $request->calculate_due_date ?? false,
                'backdated_invoice'   => $request->backdated_invoice ?? false,
                'invoice_template'    => $request->invoice_template,
                'paper_size'          => $request->paper_size,
                'qr_code'             => $request->qr_code ?? false,
                'eway_bill'           => $request->eway_bill ?? false,
                'e_invoice'           => $request->e_invoice ?? false,
                'tally_sync_enabled'  => $request->tally_sync_enabled ?? false,
                'hsn_sac'             => $request->hsn_sac,
                'bank_details'        => $request->bank_details ?? [
                    'bank_name'      => $business->primary_bank_name,
                    'ifsc'           => $business->primary_bank_ifsc,
                    'account_number' => $business->primary_bank_account_no,
                ],
                'show_bank_details'   => $request->show_bank_details ?? false,
                'payment_label'       => $request->payment_label,
                'terms_conditions'    => $request->terms_conditions,
                'invoice_notes'       => $request->invoice_notes,
                'signatory_name'      => $request->signatory_name,
                'show_signatory_name' => $request->show_signatory_name ?? false,
                'show_signatory_sign' => $request->show_signatory_sign ?? false,
            ]);

            // Handle signatory sign
            if ($request->hasFile('signatory_sign')) {
                $signatorySignPath = $request->file('signatory_sign')->store(
                    "signatory_sign/{$invoicePreference->invoice_preference_id}",
                    'public'
                );
                $invoicePreference->update(['signatory_sign' => $signatorySignPath]);
            }

            // Prepare response URLs
            $response = $invoicePreference->fresh()->toArray();
            $response['business_logo_url'] = $invoicePreference->business_logo
                ? asset('storage/' . $invoicePreference->business_logo)
                : null;
            $response['signatory_sign_url'] = $invoicePreference->signatory_sign
                ? asset('storage/' . $invoicePreference->signatory_sign)
                : null;

            return HttpStatus::created('Invoice preference created successfully', $response);
        } catch (\Throwable $e) {
            Log::error('Invoice Preference Store Error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return HttpStatus::serverError('Something went wrong');
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, $businessId)
    {
        try {
            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $invoicePreference = InvoicePreference::where('business_id', $business->business_id)->first();

            if (!$invoicePreference) {
                return HttpStatus::success('Invoice preference not found.', []);
            }

            $data = $invoicePreference->toArray();

            $data['business_logo_url'] = $invoicePreference->business_logo
                ? asset('storage/' . $invoicePreference->business_logo)
                : null;

            $data['signatory_sign_url'] = $invoicePreference->signatory_sign
                ? asset('storage/' . $invoicePreference->signatory_sign)
                : null;

            return HttpStatus::success(
                'Invoice preference details retrieved successfully.',
                $data
            );
        } catch (\Throwable $e) {
            return HttpStatus::serverError(
                'Something went wrong: ' . $e->getMessage()
            );
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $businessId)
    {
        try {
            $data = $this->trimArray($request->all());
            $request->merge($data);

            $business = $this->getAuthenticatedBusiness($request, $businessId);
            if ($business instanceof \Illuminate\Http\JsonResponse) {
                return $business;
            }

            $invoicePreference = InvoicePreference::where('business_id', $business->business_id)->first();
            if (!$invoicePreference) {
                return HttpStatus::notFound('Invoice preference not found for this business');
            }

            // Read-only fields
            $readOnlyFields = ['business_name', 'gstin', 'place_of_supply'];
            foreach ($readOnlyFields as $field) {
                if ($request->filled($field) && $request->$field !== $invoicePreference->$field) {
                    return HttpStatus::badRequest("$field cannot be updated.");
                }
            }

            // Update allowed fields
            $allColumns = $invoicePreference->getFillable();
            foreach ($allColumns as $field) {
                if (!in_array($field, $readOnlyFields) && $request->has($field)) {
                    if (isset($invoicePreference->casts[$field]) && $invoicePreference->casts[$field] === 'boolean') {
                        $invoicePreference->$field = filter_var($request->$field, FILTER_VALIDATE_BOOLEAN);
                    } elseif (isset($invoicePreference->casts[$field]) && $invoicePreference->casts[$field] === 'array') {
                        $invoicePreference->$field = is_string($request->$field)
                            ? json_decode($request->$field, true)
                            : $request->$field;
                    } else {
                        $invoicePreference->$field = $request->$field;
                    }
                }
            }

            // Update business logo
            if ($request->hasFile('business_logo')) {
                if ($invoicePreference->business_logo && Storage::disk('public')->exists($invoicePreference->business_logo)) {
                    Storage::disk('public')->delete($invoicePreference->business_logo);
                }
                $invoicePreference->business_logo = $request->file('business_logo')->store(
                    "business_logo/{$invoicePreference->business_id}",
                    'public'
                );
            }

            // Update signatory sign
            if ($request->hasFile('signatory_sign')) {
                if ($invoicePreference->signatory_sign && Storage::disk('public')->exists($invoicePreference->signatory_sign)) {
                    Storage::disk('public')->delete($invoicePreference->signatory_sign);
                }
                $invoicePreference->signatory_sign = $request->file('signatory_sign')->store(
                    "signatory_sign/{$invoicePreference->invoice_preference_id}",
                    'public'
                );
            }

            $invoicePreference->save();

            $response = $invoicePreference->fresh()->toArray();
            $response['business_logo_url'] = $invoicePreference->business_logo
                ? asset('storage/' . $invoicePreference->business_logo)
                : null;
            $response['signatory_sign_url'] = $invoicePreference->signatory_sign
                ? asset('storage/' . $invoicePreference->signatory_sign)
                : null;

            return HttpStatus::success(
                'Invoice preference updated successfully',
                $response
            );
        } catch (Exception $e) {
            Log::error('Invoice Preference Update Error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return HttpStatus::serverError('Something went wrong: ' . $e->getMessage());
        }
    }

    /**
     * Recursively trim all string values
     */
    private function trimArray(array $data): array
    {
        foreach ($data as $key => $value) {
            if (is_string($value)) {
                $data[$key] = trim($value);
            } elseif (is_array($value)) {
                $data[$key] = $this->trimArray($value);
            }
        }
        return $data;
    }

    public function getMasterHsnSac(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }

            $hsnSacCodes = MasterHsnSac::all();

            if ($hsnSacCodes->isEmpty()) {
                return HttpStatus::success('No HSN/SAC codes found.', []);
            }

            return HttpStatus::success(
                'HSN/SAC codes retrieved successfully.',
                $hsnSacCodes->toArray()
            );
        } catch (Exception $e) {
            return HttpStatus::serverError(
                'Something went wrong: ' . $e->getMessage()
            );
        }
    }

    public function getMasterStates(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return HttpStatus::unauthorized('Unauthorized');
            }

            // Fetch active states with state_code, state_name, and gst_code
            $states = MasterState::where('is_active', true)
                ->orderBy('state_name', 'asc')
                ->get(['state_code', 'state_name', 'gst_code']);

            return HttpStatus::success(
                'Master states fetched successfully',
                $states->toArray()
            );
        } catch (Exception $e) {
            Log::error('Get Master States Error', [
                'error' => $e->getMessage()
            ]);

            return HttpStatus::serverError('Something went wrong');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(InvoicePreference $invoicePreference)
    {
        //
    }
}
