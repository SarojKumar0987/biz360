<?php

namespace App\Services;

use App\Models\Inquiry;
use Illuminate\Http\Request;
use App\Helpers\Response\HttpStatus;
use App\Helpers\Validation\ProductValidator;
use Illuminate\Support\Facades\Http;

class PublicUserService
{
    public static function Create($request)
    {
        $inquiry = Inquiry::create($request);
        return HttpStatus::success('inquiry Create successfully.', $inquiry->toArray());
    }
}
