<!DOCTYPE html>
<html>

<head>
    <meta charset="UTF-8">
    <title>Your OTP Code</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f6f9fc;
            padding: 40px;
        }

        .container {
            background: #fff;
            border-radius: 12px;
            padding: 30px;
            max-width: 500px;
            margin: auto;
            text-align: center;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
        }

        .header {
            color: #007BFF;
            font-size: 22px;
            font-weight: bold;
            margin-bottom: 10px;
        }

        .otp-box {
            background: #f0f4ff;
            padding: 15px 30px;
            display: inline-block;
            font-size: 32px;
            font-weight: bold;
            color: #1e3a8a;
            border-radius: 8px;
            letter-spacing: 4px;
            margin: 20px 0;
        }

        .footer {
            color: #888;
            font-size: 14px;
            margin-top: 25px;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">Verification Code</div>
        <p>Hello,</p>
        <p>Your One-Time Password (OTP) for verification is:</p>
        <div class="otp-box">{{ $otp }}</div>
        <p>This OTP is valid for {{ env('OTP_EXPIRY_MINUTES', 5) }} minutes. Please do not share it with anyone.</p>
        <div class="footer">
            &copy; {{ date('Y') }} BizHub India. All rights reserved.
        </div>
    </div>
</body>

</html>