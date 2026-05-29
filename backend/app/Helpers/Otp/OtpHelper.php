<?php

namespace App\Helpers\Otp;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OtpHelper
{
    /**
     * Send OTP via Infobip
     */
    public static function sendInfobipOtp(string $mobile, string $otp): bool
    {
        $baseUrl    = config('services.infobip.base_url');
        $apiKey     = config('services.infobip.api_key');
        $sender     = config('services.infobip.sender');
        $peId       = config('services.infobip.pe_id');
        $templateId = config('services.infobip.template_id');
        $verifySsl  = config('services.infobip.verify_ssl', true);

        $payload = [
            "messages" => [
                [
                    "from" => $sender,
                    "destinations" => [["to" => "91{$mobile}"]],
                    "text" => "OTP to Login on ANTPAY is {$otp} and is valid for 2 minutes. Do not share this OTP with anyone for security reasons. -ANTWORKS",
                    "regional" => [
                        "indiaDlt" => [
                            "principalEntityId" => $peId,
                            "contentTemplateId" => $templateId
                        ]
                    ]
                ]
            ]
        ];

        try {
            /** @var \Illuminate\Http\Client\Response $response */
            $response = Http::withHeaders([
                'Authorization' => "App {$apiKey}",
                'Content-Type'  => 'application/json',
                'Accept'        => 'application/json',
            ])->withOptions([
                'verify' => $verifySsl,
                'timeout' => 10,
            ])->post("$baseUrl/sms/2/text/advanced", $payload);

            $json = $response->json();
            // Log::info('Infobip Response: ', $json);

            $msg = $json['messages'][0] ?? null;
            if (!$msg || !isset($msg['status'])) {
                return false;
            }

            // Return true if Infobip accepted
            return in_array($msg['status']['name'], ['PENDING_ACCEPTED', 'DELIVERED_TO_NEXT_INSTANCE'])
                || in_array($msg['status']['groupName'], ['PENDING', 'ACCEPTED']);
        } catch (\Exception $e) {
            Log::error('Infobip Exception: ' . $e->getMessage());
            return false;
        }
    }
}
