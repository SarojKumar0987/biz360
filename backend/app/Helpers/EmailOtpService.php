<?php

namespace App\Helpers;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use App\Mail\SendOtpMail;
use App\Helpers\Response\HttpStatus;

class EmailOtpService
{
    public static function send(string $email)
    {
        $hash = md5($email);
        $otpKey = "otp:$hash";
        $attemptKey = "otp_attempts:$hash";

        $attempts = Cache::get($attemptKey, 0);
        if ($attempts >= 3) {
            return HttpStatus::tooManyRequests(
                "Too many OTP requests. Try after 1 minute."
            );
        }

        Cache::put($attemptKey, $attempts + 1, now()->addMinute());

        $otp = random_int(100000, 999999);
        Cache::put($otpKey, $otp, now()->addMinutes(5));

        Mail::to($email)->send(new SendOtpMail($otp, $email));

        $masked = substr($email, 0, 2) . '***' . strstr($email, '@');

        return HttpStatus::success("OTP sent successfully.", [
            'email' => $masked
        ]);
    }

    public static function verify(string $email, string $otp)
    {
        $hash = md5($email);
        $otpKey = "otp:$hash";

        $cachedOtp = Cache::get($otpKey);

        if (!$cachedOtp) {
            return HttpStatus::badRequest("OTP expired or not found.");
        }

        if ((string)$cachedOtp !== (string)$otp) {
            return HttpStatus::badRequest("Invalid OTP.");
        }

        Cache::forget($otpKey);
        Cache::forget("otp_attempts:$hash");

        Cache::put("otp_verified:$hash", true, now()->addMinutes(10));

        return true;
    }

    public static function isVerified(string $email): bool
    {
        return Cache::get('otp_verified:' . md5($email), false);
    }

    public static function clear(string $email): void
    {
        $hash = md5($email);
        Cache::forget("otp_verified:$hash");
        Cache::forget("otp:$hash");
        Cache::forget("otp_attempts:$hash");
    }
}
