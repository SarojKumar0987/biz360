<?php

namespace App\Services;

use App\Models\Program;
use App\Models\ProgramMemberships;
use App\Models\ProgramScheme;
use App\Models\BusinessProfile;
use App\Models\ProgramInvite;
use App\Models\ProgramCampaign;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Helpers\Validation\AdminProgramValidator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProgramService
{
    /*
    |--------------------------------------------------------------------------
    | 1. CORE SEARCH & DIRECTORY
    |--------------------------------------------------------------------------
    */

    public function allProgramSearchCommon($request, $programId = null, $businessId = null)
    {
        $effectiveProgramId = $programId ?? $request->input('program_id');
        $query = Program::query();

        $query->where(function ($q) use ($businessId) {
            $q->where('visibility', 'PUBLIC')
                ->orWhere(function ($sub) use ($businessId) {
                    if ($businessId) {
                        $sub->where('visibility', 'PRIVATE')
                            ->where('anchor_id', $businessId);
                    } else {
                        $sub->whereRaw('1 = 0');
                    }
                })
                ->orWhere(function ($sub) {
                    $sub->where('program_type', 'MARKETPLACE')
                        ->where('is_default_marketplace', 1);
                });
        });

        if ($businessId) {
            $query->with(['memberships' => function ($q) use ($businessId) {
                $q->where('business_id', $businessId)->select('program_id', 'status', 'business_id');
            }]);
        }

        // =========================================================
        // PATH A: SINGLE PROGRAM FETCH (Returns Object)
        // =========================================================
        if ($effectiveProgramId) {
            $query->where('program_id', $effectiveProgramId);
            $p = $query->first();

            if (!$p) return HttpStatus::notFound('Program not found.');

            $p->program_logo_url = $p->program_logo ? asset('storage/' . $p->program_logo) : null;
            $isDefaultMarketplace = ($p->program_type === 'MARKETPLACE' && (int)$p->is_default_marketplace === 1);
            $isAnchor = ($businessId && $p->anchor_id === $businessId);

            if ($p->anchor_type === 'Admin') {
                $p->anchor_name = 'Biz360';
            } else {
                $bp = BusinessProfile::where('business_id', $p->anchor_id)->first();
                $p->anchor_name = $bp ? $bp->business_name : null;
            }

            if ($businessId) {
                $membership = $p->memberships->first();
                $status = $membership ? $membership->status : null;

                if ($status === 'REMOVED') {
                    $p->is_joined = false;
                } else {
                    $hasValidRecord = in_array($status, ['ACTIVE', 'PENDING']);
                    $p->is_joined = ($isDefaultMarketplace || $isAnchor || $hasValidRecord);
                }
            } else {
                $p->is_joined = $isDefaultMarketplace;
            }
            unset($p->memberships);

            return HttpStatus::success('Program fetched.', ['program' => $p]);
        }

        // =========================================================
        // PATH B: MULTIPLE PROGRAMS FETCH (Returns List)
        // =========================================================
        if ($request->filled('program_type')) $query->where('program_type', $request->input('program_type'));
        if ($request->filled('program_status')) $query->where('program_status', $request->input('program_status'));

        if ($request->filled('search')) {
            $search = strtolower($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->whereRaw('LOWER(program_name) LIKE ?', ["%{$search}%"])
                    ->orWhereRaw('LOWER(program_code) LIKE ?', ["%{$search}%"]);
            });
        }

        // STRICT SORTING: Latest updated items first
        $query->orderBy('updated_at', 'desc');

        $perPage = $request->input('perPage');
        $programs = $perPage ? $query->paginate((int)$perPage) : $query->get();
        $collection = $perPage ? $programs->getCollection() : $programs;

        $anchorIds = $collection->where('anchor_type', '!=', 'Admin')->pluck('anchor_id')->filter()->unique();
        $anchorNames = $anchorIds->isNotEmpty() 
            ? BusinessProfile::whereIn('business_id', $anchorIds)->pluck('business_name', 'business_id') 
            : collect();

        $collection->transform(function ($p) use ($businessId, $anchorNames) {
            $p->program_logo_url = $p->program_logo ? asset('storage/' . $p->program_logo) : null;
            $isDefaultMarketplace = ($p->program_type === 'MARKETPLACE' && (int)$p->is_default_marketplace === 1);
            $isAnchor = ($businessId && $p->anchor_id === $businessId);

            if ($p->anchor_type === 'Admin') {
                $p->anchor_name = 'Biz360';
            } else {
                $p->anchor_name = $anchorNames->get($p->anchor_id, null);
            }

            if ($businessId) {
                $membership = $p->memberships->first();
                $status = $membership ? $membership->status : null;

                if ($status === 'REMOVED') {
                    $p->is_joined = false;
                } else {
                    $hasValidRecord = in_array($status, ['ACTIVE', 'PENDING']);
                    $p->is_joined = ($isDefaultMarketplace || $isAnchor || $hasValidRecord);
                }
            } else {
                $p->is_joined = $isDefaultMarketplace;
            }
            unset($p->memberships);
            return $p;
        });

        $data = ['list' => $perPage ? $programs->items() : $programs];
        if ($perPage) {
            $data['pagination'] = [
                'total'        => $programs->total(),
                'per_page'     => $programs->perPage(),
                'current_page' => $programs->currentPage(),
                'last_page'    => $programs->lastPage(),
            ];
        }

        return HttpStatus::success('Programs fetched.', $data);
    }

    /*
    |--------------------------------------------------------------------------
    | 2. PROGRAM MANAGEMENT (Admin)
    |--------------------------------------------------------------------------
    */
    
    public function AdminCreateProgram($request, $authUser)
    {
        foreach (['program_highlights', 'lenders', 'program_config'] as $field) {
            if ($request->has($field)) {
                $request->merge([
                    $field => is_array($request->$field) ? $request->$field : json_decode($request->$field, true) ?? []
                ]);
            }
        }

        if (class_exists(AdminProgramValidator::class)) {
            $validation = AdminProgramValidator::validateCreate($request);
            if ($validation !== true) return HttpStatus::badRequest($validation);
        }

        return DB::transaction(function () use ($request, $authUser) {
            $dataToCreate = $request->all();
            $type = strtoupper($request->input('program_type'));

            $bools = [
                'is_financing_enabled', 'is_promotion_enabled', 'is_incentive_enabled',
                'show_leaderboard', 'is_default_marketplace', 'supports_invoice_financing',
                'auto_finance_on_invoice', 'is_exclusive_program'
            ];

            foreach ($bools as $b) {
                $dataToCreate[$b] = $request->boolean($b) ? 1 : 0;
            }

            if ($type === 'PROMOTION') {
                $dataToCreate['is_promotion_enabled'] = 1;
                $dataToCreate['is_incentive_enabled'] = 1;
                $dataToCreate['supports_invoice_financing'] = 0;
                $dataToCreate['is_financing_enabled'] = 0;
            } elseif ($type === 'FINANCE') {
                $dataToCreate['is_financing_enabled'] = 1;
                $dataToCreate['supports_invoice_financing'] = 1;
                $dataToCreate['is_promotion_enabled'] = 0;
                $dataToCreate['is_incentive_enabled'] = 0;
            }

            $dataToCreate['admin_id'] = $authUser->admin_id;

            if ($request->hasFile('program_logo')) {
                $dataToCreate['program_logo'] = $request->file('program_logo')
                    ->store("program_logos/{$request->program_code}", 'public');
            }

            $program = Program::create($dataToCreate);

            return HttpStatus::created('Program created successfully.', [
                'program_id' => $program->program_id,
                'program'    => $program->fresh()->toArray()
            ]);
        });
    }

    public function AdminUpdateProgram($request, $programId)
    {
        $program = Program::find($programId);
        if (!$program) return HttpStatus::notFound('Program not found.');

        return DB::transaction(function () use ($request, $program) {
            $updateData = $request->only([
                'program_name', 'program_type', 'program_status', 'start_date',
                'end_date', 'max_members', 'terms_conditions', 'business_id',
                'anchor_type', 'anchor_id'
            ]);

            $boolFields = [
                'is_financing_enabled', 'is_promotion_enabled', 'is_incentive_enabled',
                'show_leaderboard', 'is_exclusive_program', 'is_default_marketplace',
                'supports_invoice_financing', 'auto_finance_on_invoice'
            ];

            foreach ($boolFields as $field) {
                if ($request->has($field)) {
                    $updateData[$field] = $request->boolean($field) ? 1 : 0;
                }
            }

            if ($request->filled('program_type')) {
                $type = strtoupper($request->input('program_type'));
                if ($type === 'PROMOTION') {
                    $updateData['is_promotion_enabled'] = 1;
                    $updateData['is_incentive_enabled'] = 1;
                    $updateData['supports_invoice_financing'] = 0;
                    $updateData['is_financing_enabled'] = 0;
                } elseif ($type === 'FINANCE') {
                    $updateData['is_financing_enabled'] = 1;
                    $updateData['supports_invoice_financing'] = 1;
                    $updateData['is_promotion_enabled'] = 0;
                    $updateData['is_incentive_enabled'] = 0;
                }
            }

            if ($request->hasFile('program_logo')) {
                if ($program->program_logo && Storage::disk('public')->exists($program->program_logo)) {
                    Storage::disk('public')->delete($program->program_logo);
                }
                $updateData['program_logo'] = $request->file('program_logo')
                    ->store("program_logos/{$program->program_code}", 'public');
            }

            $program->update(array_filter($updateData, fn($v) => !is_null($v)));

            return HttpStatus::success('Program updated.', [
                'program_id' => $program->program_id,
                'program'    => $program->fresh()->toArray()
            ]);
        });
    }

    /*
    |--------------------------------------------------------------------------
    | 3. MULTI-IMAGE SCHEMES & CAMPAIGNS
    |--------------------------------------------------------------------------
    */

    public function createSchemeAdmin($request)
    {
        return DB::transaction(function () use ($request) {
            $jsonFields = ['eligibility_criteria', 'required_documents', 'scheme_highlights'];
            foreach ($jsonFields as $field) {
                if ($request->has($field)) {
                    $request->merge([
                        $field => is_array($request->$field) ? $request->$field : json_decode($request->$field, true) ?? []
                    ]);
                }
            }

            $programId = $request->input('program_id');
            $schemeId = $request->input('scheme_id');

            $existingScheme = null;
            if ($programId && $schemeId) {
                $existingScheme = ProgramScheme::where('program_id', $programId)->where('scheme_id', $schemeId)->first();
            }

            $isUpdate = (bool)$existingScheme;
            $data = $request->except(['media', 'existing_media']);

            $bools = ['is_active', 'is_default', 'is_exclusive'];
            foreach ($bools as $b) {
                if ($request->has($b)) {
                    $data[$b] = $request->boolean($b) ? 1 : 0;
                }
            }

            $finalMediaPaths = [];
            if ($isUpdate) {
                $currentFiles = is_array($existingScheme->media) ? $existingScheme->media : (json_decode($existingScheme->media, true) ?? []);
                $keepFiles = $request->input('existing_media', []);
                if (is_string($keepFiles)) $keepFiles = json_decode($keepFiles, true) ?? [];

                $filesToDelete = array_diff($currentFiles, $keepFiles);
                foreach ($filesToDelete as $oldFile) {
                    if (Storage::disk('public')->exists($oldFile)) {
                        Storage::disk('public')->delete($oldFile);
                    }
                }
                $finalMediaPaths = $keepFiles;
            }

            if ($request->hasFile('media')) {
                $newFiles = is_array($request->file('media')) ? $request->file('media') : [$request->file('media')];
                foreach ($newFiles as $file) {
                    if ($file->isValid()) {
                        $path = $file->store("schemes/{$programId}", 'public');
                        $finalMediaPaths[] = $path;
                    }
                }
            }
            $data['media'] = $finalMediaPaths;

            if ($isUpdate) {
                $existingScheme->update($data);
                $result = $existingScheme;
            } else {
                $data['scheme_id'] = $schemeId ?? (string) Str::uuid();
                $data['program_id'] = $programId;
                $result = ProgramScheme::create($data);
            }

            $message = $isUpdate ? 'Scheme updated successfully.' : 'New scheme created under program.';

            return HttpStatus::success($message, [
                'scheme_id' => $result->scheme_id,
                'scheme' => $result->fresh()
            ]);
        });
    }

    public function createCampaignAdmin($request)
    {
        return DB::transaction(function () use ($request) {
            $jsonFields = ['eligibility', 'rules_json'];
            foreach ($jsonFields as $field) {
                if ($request->has($field)) {
                    $val = $request->input($field);
                    $decoded = is_array($val) ? $val : json_decode($val, true);

                    if (is_array($decoded)) {
                        array_walk_recursive($decoded, function (&$item) {
                            if ($item === 'no') $item = false;
                            if ($item === 'yes') $item = true;
                        });
                    }
                    $request->merge([$field => $decoded ?? []]);
                }
            }

            if ($request->has('target_audience')) {
                $audience = strtoupper($request->input('target_audience'));
                if (empty($audience) || is_array($audience)) {
                    $audience = 'BOTH';
                }
                $request->merge(['target_audience' => $audience]);
            }

            $programId = $request->input('program_id');
            $campaignId = $request->input('campaign_id');

            $campaign = ProgramCampaign::where('program_id', $programId)->where('campaign_id', $campaignId)->first();
            $isUpdate = (bool)$campaign;
            $data = $request->except(['media', 'existing_media', 'business_id']);

            $finalMediaPaths = [];
            if ($isUpdate) {
                $currentFiles = is_array($campaign->media) ? $campaign->media : [];
                $keepFiles = $request->input('existing_media', []);
                if (is_string($keepFiles)) $keepFiles = json_decode($keepFiles, true) ?? [];
                $finalMediaPaths = $keepFiles;
            }

            if ($request->hasFile('media')) {
                $newFiles = is_array($request->file('media')) ? $request->file('media') : [$request->file('media')];
                foreach ($newFiles as $file) {
                    if ($file->isValid()) {
                        $path = $file->store("campaigns/{$programId}", 'public');
                        $finalMediaPaths[] = $path;
                    }
                }
            }
            $data['media'] = $finalMediaPaths;

            if ($isUpdate) {
                $campaign->update($data);
                $result = $campaign;
            } else {
                $data['campaign_id'] = $campaignId ?? (string) Str::uuid();
                $data['program_id'] = $programId;
                $result = ProgramCampaign::create($data);
            }

            return HttpStatus::success($isUpdate ? 'Campaign updated.' : 'Campaign created.', [
                'campaign' => $result->fresh()
            ]);
        });
    }

    /*
    |--------------------------------------------------------------------------
    | 4. SCHEME & CAMPAIGN SEARCH (List vs Single Object)
    |--------------------------------------------------------------------------
    */

    public function schemeSearchCommon($request)
    {
        $query = ProgramScheme::with('program:program_id,program_name,program_code');

        // =========================================================
        // PATH A: SINGLE SCHEME FETCH (Returns Object)
        // =========================================================
        if ($request->filled('scheme_id')) {
            $query->where('scheme_id', $request->input('scheme_id'));
            
            $isAnchor = $request->input('is_anchor', false);
            $isAdmin  = in_array(optional($request->user())->user_role, ['super_admin', 'admin']);

            if (!$isAnchor && !$isAdmin) {
                $query->where('status', 'ACTIVE');
            }

            $item = $query->first();
            if (!$item) {
                return HttpStatus::notFound('Scheme not found or unauthorized.');
            }

            $data = $item->toArray();
            $data['program_name'] = $item->program->program_name ?? null;
            $data['program_code'] = $item->program->program_code ?? null;
            unset($data['program']);

            return HttpStatus::success('Scheme details fetched.', ['scheme' => $data]);
        }

        // =========================================================
        // PATH B: MULTIPLE SCHEMES FETCH (Returns List)
        // =========================================================
        if ($request->filled('program_id')) {
            $query->where('program_id', $request->input('program_id'));
        }

        if ($request->filled('scheme_name')) {
            $query->whereRaw('LOWER(scheme_name) LIKE ?', ['%' . strtolower($request->input('scheme_name')) . '%']);
        }

        if ($request->filled('financing_type')) {
            $query->where('financing_type', $request->input('financing_type'));
        }

        if ($request->filled('scheme_type')) {
            $query->where('scheme_type', $request->input('scheme_type'));
        }

        $isAnchor = $request->input('is_anchor', false);
        $isAdmin  = in_array(optional($request->user())->user_role, ['super_admin', 'admin']);

        if (!$isAnchor && !$isAdmin) {
            $query->where('status', 'ACTIVE');
        } else {
            if ($request->filled('status')) {
                $query->where('status', $request->input('status'));
            }
        }

        // STRICT SORTING: Latest updated items first
        $query->orderBy('updated_at', 'desc');

        if ($request->hasAny(['perPage', 'per_page'])) {
            $perPage = (int) $request->input('perPage', $request->input('per_page', 10));
            $schemes = $query->paginate($perPage);

            $list = $schemes->getCollection()->map(function ($item) {
                $data = $item->toArray();
                $data['program_name'] = $item->program->program_name ?? null;
                $data['program_code'] = $item->program->program_code ?? null;
                unset($data['program']);
                return $data;
            });

            return HttpStatus::success('Schemes fetched successfully.', [
                'list' => $list,
                'pagination' => [
                    'total'        => $schemes->total(),
                    'per_page'     => $schemes->perPage(),
                    'current_page' => $schemes->currentPage(),
                    'last_page'    => $schemes->lastPage(),
                ]
            ]);
        }

        $list = $query->get()->map(function ($item) {
            $data = $item->toArray();
            $data['program_name'] = $item->program->program_name ?? null;
            $data['program_code'] = $item->program->program_code ?? null;
            unset($data['program']);
            return $data;
        });

        return HttpStatus::success('All schemes fetched.', ['list' => $list]);
    }

    public function campaignSearchCommon($request)
    {
        $query = ProgramCampaign::with('program:program_id,program_name,program_code');

        // =========================================================
        // PATH A: SINGLE CAMPAIGN FETCH (Returns Object)
        // =========================================================
        if ($request->filled('campaign_id')) {
            $query->where('campaign_id', $request->input('campaign_id'));
            
            $isAnchor = $request->input('is_anchor', false);
            $isAdmin  = in_array(optional($request->user())->user_role, ['super_admin', 'admin']);

            if (!$isAnchor && !$isAdmin) {
                $query->where('status', 'ACTIVE');
            }

            $item = $query->first();
            if (!$item) {
                return HttpStatus::notFound('Campaign not found or unauthorized.');
            }

            $data = $item->toArray();
            $data['program_name'] = $item->program->program_name ?? null;
            $data['program_code'] = $item->program->program_code ?? null;
            unset($data['program']);

            return HttpStatus::success('Campaign details fetched.', ['campaign' => $data]);
        }

        // =========================================================
        // PATH B: MULTIPLE CAMPAIGNS FETCH (Returns List)
        // =========================================================
        if ($request->filled('program_id')) {
            $query->where('program_id', $request->input('program_id'));
        }

        if ($request->filled('campaign_name')) {
            $query->whereRaw('LOWER(campaign_name) LIKE ?', ['%' . strtolower($request->input('campaign_name')) . '%']);
        }

        if ($request->filled('campaign_type')) {
            $query->where('campaign_type', $request->input('campaign_type'));
        }

        $isAnchor = $request->input('is_anchor', false);
        $isAdmin  = in_array(optional($request->user())->user_role, ['super_admin', 'admin']);

        if (!$isAnchor && !$isAdmin) {
            $query->where('status', 'ACTIVE');
        } else {
            if ($request->filled('status')) {
                $query->where('status', $request->input('status'));
            }
        }

        // STRICT SORTING: Latest updated items first
        $query->orderBy('updated_at', 'desc');

        if ($request->hasAny(['perPage', 'per_page'])) {
            $perPage = (int) $request->input('perPage', $request->input('per_page', 10));
            $campaigns = $query->paginate($perPage);

            $list = $campaigns->getCollection()->map(function ($item) {
                $data = $item->toArray();
                $data['program_name'] = $item->program->program_name ?? null;
                $data['program_code'] = $item->program->program_code ?? null;
                unset($data['program']);
                return $data;
            });

            return HttpStatus::success('Campaigns fetched successfully.', [
                'list' => $list,
                'pagination' => [
                    'total'        => $campaigns->total(),
                    'per_page'     => $campaigns->perPage(),
                    'current_page' => $campaigns->currentPage(),
                    'last_page'    => $campaigns->lastPage(),
                ]
            ]);
        }

        $list = $query->get()->map(function ($item) {
            $data = $item->toArray();
            $data['program_name'] = $item->program->program_name ?? null;
            $data['program_code'] = $item->program->program_code ?? null;
            unset($data['program']);
            return $data;
        });

        return HttpStatus::success('All campaigns fetched.', ['list' => $list]);
    }

    /*
    |--------------------------------------------------------------------------
    | 5. MEMBERSHIP & COMPLIANCE
    |--------------------------------------------------------------------------
    */

    public function joined_program_common($request, $id = null, $isAdmin = false, $secondaryProgramId = null)
    {
        $authUser = $request->user();
        $query = ProgramMemberships::query()->with(['program', 'business']);

        $programId = $secondaryProgramId ?? $request->query('program_id');
        $targetBusinessId = null;
        $isProgramContext = false;
        $internalManagerFlag = $isAdmin;

        if (!empty($id) && Str::isUuid($id)) {
            if ($isAdmin) {
                $isProgramContext = true;
                $query->where('program_id', $id);
            } else {
                if ($programId) {
                    $isProgramContext = true;
                    $program = Program::where('program_id', $programId)->first();

                    if ($program && $program->anchor_id === $id) {
                        $query->where('program_id', $programId);
                        $internalManagerFlag = true;
                    } else {
                        $query->where('program_id', $programId)->where('business_id', $id);
                    }
                } else {
                    $query->where('business_id', $id);
                    $targetBusinessId = $id;
                }
            }
        }

        $searchTerm = strtolower($request->input('search', $request->input('program_name')));
        if ($searchTerm) {
            $query->where(function ($q) use ($searchTerm) {
                $q->whereHas('program', function ($sub) use ($searchTerm) {
                    $sub->whereRaw('LOWER(program_name) LIKE ?', ["%{$searchTerm}%"])
                        ->orWhereRaw('LOWER(program_code) LIKE ?', ["%{$searchTerm}%"]);
                })->orWhereHas('business', function ($sub) use ($searchTerm) {
                    $sub->whereRaw('LOWER(business_name) LIKE ?', ["%{$searchTerm}%"]);
                });
            });
        }

        if (!$internalManagerFlag && !$request->filled('status')) {
            $query->where('status', '!=', 'REMOVED');
        } elseif ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $perPage = (int) $request->input('perPage', 10);
        
        // STRICT SORTING: Latest updated items first
        $paginated = $query->orderBy('updated_at', 'desc')->paginate($perPage);
        $items = collect($paginated->items());

        $marketplaceInjected = false;
        if ($targetBusinessId && !$isProgramContext && $paginated->currentPage() === 1) {
            $marketplace = Program::where('program_type', 'MARKETPLACE')
                ->where('is_default_marketplace', 1)
                ->where('program_status', 'ACTIVE')
                ->first();

            if ($marketplace) {
                $isNameMatch = !$searchTerm || str_contains(strtolower($marketplace->program_name), $searchTerm);
                $isStatusMatch = !$request->filled('status') || strtoupper($request->status) === 'ACTIVE';

                if ($isNameMatch && $isStatusMatch && !$items->contains('program_id', $marketplace->program_id)) {
                    $business = BusinessProfile::where('business_id', $targetBusinessId)->first();
                    if ($business) {
                        $items->prepend((object)[
                            "membership_id" => "default-marketplace-" . $targetBusinessId,
                            "business_id"   => $targetBusinessId,
                            "business"      => (object)["business_name" => $business->business_name],
                            "program_id"    => $marketplace->program_id,
                            "program"       => $marketplace,
                            "status"        => "ACTIVE",
                            "role"          => "MEMBER",
                            "joined_at"     => $marketplace->created_at,
                        ]);
                        $marketplaceInjected = true;
                    }
                }
            }
        }

        $list = $items->map(function ($m) use ($internalManagerFlag) {
            $prog = $m->program ?? null;
            if ($internalManagerFlag) {
                $memberIsAnchor = ($prog && $prog->anchor_id === $m->business_id);
                $displayRole = ($memberIsAnchor || (isset($m->role) && $m->role === 'ANCHOR')) ? 'ANCHOR' : 'MEMBER';
            } else {
                $displayRole = (isset($m->role) && $m->role === 'ANCHOR') ? 'ANCHOR' : 'MEMBER';
            }

            return [
                "membership_id" => $m->membership_id ?? $m->id,
                "business_id"   => $m->business_id,
                "business_name" => $m->business->business_name ?? 'N/A',
                "program_id"    => $m->program_id,
                "program_name"  => $prog->program_name ?? 'N/A',
                "program_code"  => $prog->program_code ?? 'N/A',
                "status"        => $m->status,
                "role"          => $displayRole,
                "joined_at"     => isset($m->joined_at) ?
                    (is_string($m->joined_at) ? $m->joined_at : $m->joined_at->format('Y-m-d\TH:i:s.000000\Z')) : null,
            ];
        });

        $totalCount = $paginated->total() + ($marketplaceInjected ? 1 : 0);

        return HttpStatus::success('Data fetched successfully.', [
            "list" => $list,
            "pagination" => [
                "total"        => $totalCount,
                "per_page"     => $paginated->perPage(),
                "current_page" => $paginated->currentPage(),
                "last_page"    => (int) ceil($totalCount / $perPage),
            ]
        ]);
    }

    public function approveMembershipAdmin($membershipId, $approverLabel)
    {
        $membership = ProgramMemberships::find($membershipId);
        if (!$membership) return HttpStatus::notFound('Membership record not found.');
        if ($membership->status === 'ACTIVE') return HttpStatus::badRequest('This membership is already active.');

        $membership->update([
            'status'      => 'ACTIVE',
            'approved_by' => $approverLabel,
            'approved_at' => now(),
            'joined_at'   => now()
        ]);

        return HttpStatus::success("Membership successfully approved by {$approverLabel}.");
    }

    public function rejectMembershipAdmin($request, $membershipId, $authUser)
    {
        $membership = ProgramMemberships::where('id', $membershipId)->orWhere('membership_id', $membershipId)->first();
        if (!$membership) return HttpStatus::notFound('Membership not found.');

        $membership->update(['status' => 'REMOVED', 'rejection_reason' => $request->rejection_reason]);
        return HttpStatus::success('Membership rejected.');
    }

    public function handleRevocationService($request, $authUser, $context)
    {
        $membershipId = $request->membership_id;
        $membership = ProgramMemberships::with('program')->where('membership_id', $membershipId)->first();
        if (!$membership) return HttpStatus::notFound('Membership record not found.');

        $reason = $request->input('revocation_reason') ?? $request->input('leave_reason') ?? 'No reason provided';

        if ($context === 'ADMIN') {
            if ($membership->role === 'ANCHOR') {
                $membership->update(['role' => 'MEMBER', 'rejection_reason' => $reason]);
                return HttpStatus::success('Anchor revoked. User downgraded to Member.');
            }
            $membership->update(['status' => 'REMOVED', 'rejection_reason' => $reason]);
            return HttpStatus::success('Membership successfully removed by Admin.');
        }

        if ($context === 'USER') {
            $anchorIdReq   = $request->input('anchor_id');
            $businessIdReq = $request->input('Business_id');

            if ($anchorIdReq) {
                $isAnchorOwner = BusinessProfile::where('business_id', $anchorIdReq)->where('user_id', $authUser->user_id)->exists();
                if (!$isAnchorOwner || $membership->program->anchor_id !== $anchorIdReq) {
                    return HttpStatus::forbidden('Unauthorize User to revoke the request.');
                }
                $membership->update(['status' => 'REMOVED', 'rejection_reason' => $reason]);
                return HttpStatus::success('Member has been removed by the Anchor.');
            }

            if ($businessIdReq) {
                if ($membership->business_id !== $businessIdReq) return HttpStatus::forbidden('Unauthorize User: Business ID mismatch.');
                if ($membership->role === 'ANCHOR' || $membership->program->anchor_id === $businessIdReq) {
                    return HttpStatus::forbidden('You are anchor not able to leave program, Please contact admin.');
                }
                $membership->update(['status' => 'REMOVED', 'rejection_reason' => $reason]);
                return HttpStatus::success('You have successfully left the program.');
            }
        }
        return HttpStatus::badRequest('Invalid request: Missing required ID fields.');
    }

    /*
    |--------------------------------------------------------------------------
    | 6. UTILITIES, INVITES & BUSINESS PROFILES
    |--------------------------------------------------------------------------
    */

    public function createProgramInvite($request, $inviterId, $creatorRole)
    {
        $program = Program::where('program_id', $request->program_id)->first();
        if (!$program) return HttpStatus::notFound('Program not found.');

        $token = Str::random(8);
        $appUrl = config('app.url');

        $inviteData = [
            'invite_id'    => (string) Str::uuid(),
            'program_id'   => $program->program_id,
            'token'        => $token,
            'email'        => $request->email,
            'phone'        => $request->phone,
            'created_by'   => $inviterId,
            'expiry_date'  => $request->expiry_date ?? now()->addDays(7),
            'max_usage'    => $request->max_usage ?? 1,
            'used_count'   => 0,
            'auto_approve' => $request->boolean('auto_approve') ? 1 : 0,
            'status'       => 'ACTIVE',
        ];

        ProgramInvite::create($inviteData);
        $prettyUrl = rtrim($appUrl, '/') . '/' . $program->program_code . '?token=' . $token;

        return HttpStatus::success('Invitation created successfully.', [
            'invite_link' => $prettyUrl,
            'token'       => $token,
            'created_by'  => $creatorRole
        ]);
    }

    public function getPublicProgramDetails($code)
    {
        $program = Program::where('program_code', $code)->first();
        if (!$program) return HttpStatus::notFound('Program not found.');

        return HttpStatus::success('Data fetched.', [
            'program_name' => $program->program_name,
            'program_code' => $program->program_code,
            'logo'         => $program->program_logo,
            'description'  => $program->program_description,
            'highlights'   => $program->program_highlights,
        ]);
    }

    public function ProgramInviteListCommon($request, $programId = null)
    {
        $query = ProgramInvite::with(['program:program_id,program_name,program_code']);

        $targetProgramId = $programId ?? $request->query('program_id');
        if ($targetProgramId) $query->where('program_id', $targetProgramId);

        if ($request->filled('email')) {
            $query->whereRaw('LOWER(email) LIKE ?', ['%' . strtolower($request->email) . '%']);
        }

        if ($request->filled('phone')) {
            $query->where('phone', 'like', '%' . $request->phone . '%');
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('program_name')) {
            $searchName = strtolower($request->program_name);
            $query->whereHas('program', function ($q) use ($searchName) {
                $q->whereRaw('LOWER(program_name) LIKE ?', ['%' . $searchName . '%']);
            });
        }

        $perPage = $request->input('perPage', 10);
        
        // STRICT SORTING: Latest updated items first
        $invites = $query->orderBy('updated_at', 'desc')->paginate($perPage);

        $appUrl = config('app.url');
        $list = collect($invites->items())->map(function ($invite) use ($appUrl) {
            return [
                'invite_id'    => $invite->invite_id,
                'program_id'   => $invite->program_id,
                'program_name' => $invite->program->program_name ?? 'N/A',
                'email'        => $invite->email,
                'phone'        => $invite->phone,
                'token'        => $invite->token,
                'status'       => $invite->status,
                'used_count'   => $invite->used_count,
                'max_usage'    => $invite->max_usage,
                'expiry_date'  => $invite->expiry_date,
                'invite_link'  => rtrim($appUrl, '/') . '/' . ($invite->program->program_code ?? 'unknown') . '?token=' . $invite->token,
                'created_at'   => $invite->created_at,
            ];
        });

        return HttpStatus::success('Invitation list fetched successfully.', [
            'list'       => $list,
            'pagination' => [
                'total'        => $invites->total(),
                'current_page' => $invites->currentPage(),
                'last_page'    => $invites->lastPage(),
                'per_page'     => $invites->perPage(),
            ]
        ]);
    }

    public function acceptInviteUser($request, $authUser)
    {
        $invite = ProgramInvite::where('invite_id', $request->invite_id)->where('status', 'ACTIVE')->first();
        if (!$invite) return HttpStatus::badRequest('Invalid or expired invite.');

        $membership = ProgramMemberships::updateOrCreate(
            ['program_id' => $invite->program_id, 'business_id' => $request->business_id],
            ['status' => $invite->auto_approve ? 'ACTIVE' : 'PENDING', 'joined_at' => now()]
        );

        $invite->increment('used_count');
        return HttpStatus::success('Invite accepted successfully.', $membership->toArray());
    }

    public function leaveProgramUser($request, $programId, $authUser)
    {
        $membership = ProgramMemberships::where('program_id', $programId)->where('business_id', $request->business_id)->first();
        if ($membership) {
            $membership->update(['status' => 'REMOVED', 'left_at' => now()]);
            return HttpStatus::success('Left program.');
        }
        return HttpStatus::notFound('Membership not found.');
    }

    public function programJoinUser($request, $userId)
    {
        $programId  = $request->program_id;
        $businessId = $request->business_id;

        $ownsBusiness = BusinessProfile::where('business_id', $businessId)->where('user_id', $userId)->exists();
        if (!$ownsBusiness) return HttpStatus::forbidden('Unauthorized access to this business profile.');

        $program = Program::where('program_id', $programId)->first();
        if ($program->program_status !== 'ACTIVE') return HttpStatus::badRequest('This program is not active.');

        $existing = ProgramMemberships::where('program_id', $programId)->where('business_id', $businessId)->first();
        if ($existing && in_array($existing->status, ['ACTIVE', 'PENDING'])) {
            return HttpStatus::badRequest("You have already joined or have a pending request.");
        }

        $newStatus = ($program->auto_approve) ? 'ACTIVE' : 'PENDING';

        ProgramMemberships::updateOrCreate(
            ['program_id' => $programId, 'business_id' => $businessId],
            ['status' => $newStatus, 'joined_via' => 'REQUEST', 'role' => 'MEMBER', 'joined_at' => ($newStatus === 'ACTIVE') ? now() : null, 'created_at' => now()]
        );

        return HttpStatus::success($newStatus === 'ACTIVE' ? 'Joined successfully.' : 'Join request submitted.');
    }

    public function rejectInviteUser($request, $authUser)
    {
        $invite = ProgramInvite::where('invite_id', $request->invite_id)->first();
        if (!$invite) return HttpStatus::notFound('Invitation not found.');

        $invite->update(['status' => 'REJECTED']);
        return HttpStatus::success('Invitation declined successfully.');
    }

    public function deleteProgramAdmin($programId)
    {
        Program::find($programId)?->delete();
        return HttpStatus::success('Deleted.');
    }

    public function deleteSchemeAdmin($schemeId)
    {
        ProgramScheme::where('scheme_id', $schemeId)->delete();
        return HttpStatus::success('Deleted.');
    }

    public function deleteCampaignAdmin($campaignId)
    {
        ProgramCampaign::where('campaign_id', $campaignId)->delete();
        return HttpStatus::success('Deleted.');
    }

    public function businessProfileCommon($request, $businessId)
    {
        if ($businessId) {
            $profile = BusinessProfile::where('business_id', $businessId)->first();
            if (!$profile) return HttpStatus::notFound('Business not found.');

            $profile->business_logo_url = $profile->business_logo ? asset('storage/' . $profile->business_logo) : null;
            return HttpStatus::success('Profile fetched.', ['profile' => $profile]);
        }

        $query = BusinessProfile::query();

        if ($request->has('verified')) $query->where('verified', $request->boolean('verified'));

        if ($request->filled('search')) {
            $search = strtolower($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->whereRaw('LOWER(business_name) LIKE ?', ["%{$search}%"])
                    ->orWhereRaw('LOWER(gstin) LIKE ?', ["%{$search}%"])
                    ->orWhereRaw('LOWER(primary_email) LIKE ?', ["%{$search}%"])
                    ->orWhereRaw('LOWER(b2b_id) LIKE ?', ["%{$search}%"]);
            });
        }

        // STRICT SORTING: Latest updated items first
        $query->orderBy('updated_at', 'desc');

        if ($request->has('perPage')) {
            $perPage = (int) $request->input('perPage', 10);
            $results = $query->paginate($perPage);
            $collection = $results->getCollection();
        } else {
            $results = $query->get();
            $collection = $results;
        }

        $collection->transform(function ($p) {
            $p->business_logo_url = $p->business_logo ? asset('storage/' . $p->business_logo) : null;
            return $p;
        });

        $data = ['profiles' => $request->has('perPage') ? $results->items() : $results];

        if ($request->has('perPage')) {
            $data['pagination'] = [
                'total'        => $results->total(),
                'per_page'     => $results->perPage(),
                'current_page' => $results->currentPage(),
                'last_page'    => $results->lastPage(),
            ];
        }

        return HttpStatus::success('Profiles fetched.', $data);
    }
}