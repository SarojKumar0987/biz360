<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class SendOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $otp;
    public ?string $email;

    /**
     * Create a new message instance.
     */
    public function __construct(string $otp, ?string $email = null)
    {
        $this->otp = $otp;
        $this->email = $email;
    }

    /**
     * Build the message.
     */
    public function build()
    {
        return $this->subject('Your One-Time Password (OTP)')
            ->view('emails.otp')
            ->with([
                'otp' => $this->otp,
                'email' => $this->email,
            ]);
    }
}
