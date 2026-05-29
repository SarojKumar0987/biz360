<?php

namespace App\Helpers\Otp;

use Carbon\Carbon;
use App\Models\OtpVerification;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use App\Helpers\Response\HttpStatus;
use Illuminate\Support\Facades\Log;
use Exception;

class Otpsend
{
    public static function sendOtp(string $mobile, string $source, string $successMessage)
    {
        try {
            $otpCode       = rand(100000, 999999);
            $now           = Carbon::now();
            $expiryMinutes = (int) env('OTP_EXPIRY_MINUTES', 2);
            $oneMinuteAgo  = $now->copy()->subMinute();

            $otp = OtpVerification::where([
                'contact_type'  => 'mobile',
                'contact_value' => $mobile,
                'source'        => $source,
            ])->first();

            if ($otp) {
                if ($otp->retry_count >= 3 && $otp->updated_at > $oneMinuteAgo) {
                    return HttpStatus::tooManyRequests(
                        'You have reached retry limit. Try again after 1 minute.'
                    );
                }

                $retryCount = $otp->updated_at < $oneMinuteAgo
                    ? 1
                    : $otp->retry_count + 1;

                $otp->update([
                    'otp_code'    => Hash::make($otpCode),
                    'expiry_time' => $now->copy()->addMinutes($expiryMinutes),
                    'is_verified' => false,
                    'verified_at' => null,
                    'retry_count' => $retryCount,
                ]);
            } else {
                $otp = OtpVerification::create([
                    'otp_id'        => (string) Str::uuid(),
                    'contact_type'  => 'mobile',
                    'contact_value' => $mobile,
                    'otp_code'      => Hash::make($otpCode),
                    'expiry_time'   => $now->copy()->addMinutes($expiryMinutes),
                    'retry_count'   => 1,
                    'is_verified'   => false,
                    'source'        => $source,
                ]);
            }

            OtpHelper::sendInfobipOtp($mobile, $otpCode);

            return HttpStatus::created($successMessage, [
                'otp_id'      => $otp->otp_id,
                'retry_count' => $otp->retry_count,
                'mobile'      => substr($mobile, 0, 3) . '***' . substr($mobile, -3),
            ]);
        } catch (Exception $e) {
            Log::error('OTP Send Helper Error', [
                'message' => $e->getMessage(),
                'file'    => $e->getFile(),
                'line'    => $e->getLine(),
            ]);

            return HttpStatus::serverError('Failed to send OTP.');
        }
    }
}
