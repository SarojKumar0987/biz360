<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],


    // --------------------------------------------
    // OTP SERVICE - INFOBIP
    // --------------------------------------------

    'infobip' => [
        'base_url'    => env('INFOBIP_BASE_URL'),
        'api_key'     => env('INFOBIP_API_KEY'),
        'sender'      => env('INFOBIP_SENDER'),
        'pe_id'       => env('INFOBIP_PE_ID'),
        'template_id' => env('INFOBIP_TEMPLATE_ID'),
        'verify_ssl'  => env('HTTP_VERIFY_SSL', true),
    ],

    // --------------------------------------------
    // DIGITAP (Account Aggregator)
    // --------------------------------------------

    'digitap' => [
        'client_id'     => env('DIGITAP_CLIENT_ID', '11199344'),
        'client_secret' => env('DIGITAP_CLIENT_SECRET', 'jFjXGxllHLzs1jlQIcM9leJZL4RRAhCk'),
        'base_url'      => env('DIGITAP_BASE_URL', 'https://svcdemo.digitap.work'),
        'consent_valid_days' => env('AA_CONSENT_VALID_DAYS', 30),
    ],

    // --------------------------------------------
    // EASEBUZZ
    // --------------------------------------------

    'easebuzz' => [
        'base_url' => env('EASEBUZZ_BASE_URL', 'https://api.easebuzz.dev/teller/v1'),
        'key'      => env('EASEBUZZ_KEY', '2C3D80A2D1'),
        'salt'     => env('EASEBUZZ_SALT', '857D984D5C'),
        'ai_id'    => env('EASEBUZZ_AI', 'SA36'),
    ],
    'easebuzz_upi' => [
        'key' => env('EASEBUZZ_UPI_KEY'),
        'salt' => env('EASEBUZZ_UPI_SALT'),
        'base_url' => env('EASEBUZZ_UPI_BASE_URL'),
        'payment_url' => env('EASEBUZZ_UPI_PAYMENT_URL'),
    ],
];
