<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;
use App\Helpers\Response\HttpStatus;

class OtpTokenAuth
{
    public function handle(Request $request, Closure $next)
    {
        $bearer = $request->bearerToken();
        if (!$bearer) {
            return HttpStatus::unauthorized('Missing access token.');
        }

        $token = str_contains($bearer, '|') ? explode('|', $bearer, 2)[1] : $bearer;

        $personalToken = PersonalAccessToken::findToken($token);
        if (!$personalToken) {
            return HttpStatus::unauthorized('Invalid token.');
        }

        if ($personalToken->expires_at && now()->gt($personalToken->expires_at)) {
            return HttpStatus::unauthorized('Expired token.');
        }

        $tokenable = $personalToken->tokenable;
        if (!$tokenable) {
            return HttpStatus::unauthorized('Invalid token owner.');
        }

        $request->setUserResolver(fn() => $tokenable);

        return $next($request);
    }
}
