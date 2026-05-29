<?php

namespace App\Helpers\ThirdParty;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;

class KycHelper
{
    /**
     * Verify bank account via PennyDrop
     */
    public static function verifyBank(string $fullname, string $accountNo, string $ifsc)
    {
        $url = "https://antworksp2p.com/kycapi/bank_validation";

        $payload = [
            "fullname"   => $fullname,
            "account_no" => $accountNo,
            "ifsc_code"  => $ifsc,
            "source"     => "LS_NODE"
        ];

        try {

            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
                'client_id'    => 'antworkCurlApi',
                'secret'       => 'testing@1234#',
            ])->withOptions([
                'curl' => [
                    CURLOPT_RESOLVE => [
                        'antworksp2p.com:443:10.14.1.2',
                        'www.antworksp2p.com:443:10.14.1.2',
                    ],
                    CURLOPT_TIMEOUT        => 30,
                    CURLOPT_CONNECTTIMEOUT => 15,
                ]
            ])->post($url, $payload);

            if (!$response->successful()) {
                Log::error("PennyDrop API Failed", [
                    'status' => $response->status(),
                    'body'   => $response->body(),
                ]);

                return [
                    'is_verified' => false,
                    'message'     => $response->body(),
                    'raw'         => $response->json(),
                    'bank_status' => false,
                    'name_ok'     => false,
                    'score_ok'    => false,
                ];
            }

            $resp  = $response->json();
            $model = $resp['data']['model'] ?? [];

            $status        = $model['status'] ?? '';
            $isNameMatch   = $model['isNameMatch'] ?? false;
            $matchingScore = $model['matchingScore'] ?? 0;

            $isVerified = ($status === 'SUCCESS') && $isNameMatch && $matchingScore >= 70;

            return [
                'is_verified' => $isVerified,
                'message'     => $resp['msg'] ?? 'No message',
                'raw'         => $resp,
                'bank_status' => ($status === 'SUCCESS'),
                'name_ok'     => $isNameMatch,
                'score_ok'    => $matchingScore >= 70,
            ];
        } catch (ConnectionException | RequestException $e) {

            Log::error("PennyDrop Connection Error", ['msg' => $e->getMessage()]);

            return [
                'is_verified' => false,
                'message'     => $e->getMessage(),
                'bank_status' => false,
                'name_ok'     => false,
                'score_ok'    => false,
            ];
        } catch (\Exception $e) {

            Log::error("PennyDrop Unexpected Error", ['msg' => $e->getMessage()]);

            return [
                'is_verified' => false,
                'message'     => $e->getMessage(),
                'bank_status' => false,
                'name_ok'     => false,
                'score_ok'    => false,
            ];
        }
    }
}
