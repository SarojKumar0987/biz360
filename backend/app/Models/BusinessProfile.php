<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class BusinessProfile extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'business_profiles';
    protected $primaryKey = 'business_id';

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'user_id',
        'b2b_id',
        'easebuuzz_id',
        'business_name',
        'trade_name',
        'business_logo',
        'gstin',
        'sector',
        'profile_status',
        'industry_type',
        'product_preference',
        'onboarded_as',
        'primary_address',
        'primary_email',
        'bank_linked_mobile',
        'primary_bank_name',
        'primary_bank_ifsc',
        'primary_bank_account_no',
        'primary_bank_account_type',
        'verified',
        'contact_person',
        'gst_proof',
        'account_proof',
        'remarks',
    ];

    protected $casts = [
        'sector'    => 'array',
        'verified' => 'boolean',
        'product_preference' => 'array',
        'primary_address' => 'array',
        'contact_person' => 'array',
        'industry_type' => 'array',
        'business_id' => 'string',
        'user_id' => 'string',
        'bank_linked_mobile' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(BusinessUser::class, 'user_id', 'user_id');
    }

    public function accountAggregatorReports()
    {
        return $this->hasMany(AccountAggregatorReport::class, 'business_id', 'business_id');
    }

    public function bankAccountVerifications()
    {
        return $this->hasMany(BankAccountVerification::class, 'business_id', 'business_id');
    }

    public function latestAccountAggregatorReport()
    {
        return $this->hasOne(AccountAggregatorReport::class, 'business_id', 'business_id')
            ->latest('fetch_date');
    }

    public function verifiedBankAccount()
    {
        return $this->hasOne(BankAccountVerification::class, 'business_id', 'business_id')
            ->where('verification_status', 'success');
    }


    public function markAsVerified()
    {
        $this->update(['verified' => true]);
    }

    public function hasVerifiedBankAccount()
    {
        return $this->bankAccountVerifications()
            ->where('verification_status', 'success')
            ->exists();
    }

    public function getPrimaryContactPerson()
    {
        $data = $this->contact_person;
        return is_array($data) && !empty($data)
            ? (is_array($data[0]) ? $data[0] : $data)
            : null;
    }

    public function getPrimaryAddress()
    {
        $data = $this->primary_address;
        return is_array($data) && !empty($data)
            ? (is_array($data[0]) ? $data[0] : $data)
            : null;
    }


    public function getPrimaryContact()
    {
        $data = $this->contact_person;

        if (empty($data)) {
            return null;
        }

        $contact = is_array($data) ? $data : json_decode($data, true);

        if (empty($contact)) {
            return null;
        }

        if (isset($contact[0]) && is_array($contact[0])) {
            return $contact[0];
        }

        return $contact;
    }

    public function getPrimaryAddressPerson()
    {
        $data = $this->primary_address;

        if (empty($data)) {
            return null;
        }

        $address = is_array($data) ? $data : json_decode($data, true);

        if (empty($address)) {
            return null;
        }

        if (isset($address[0]) && is_array($address[0])) {
            return $address[0];
        }

        return $address;
    }


    public function scopeVerified($query)
    {
        return $query->where('verified', true);
    }

    public function scopeByGstin($query, $gstin)
    {
        return $query->where('gstin', $gstin);
    }

    public function scopeByUserId($query, $userId)
    {
        return $query->where('user_id', $userId);
    }
    public function bharatConnect()
    {
        return $this->hasOne(
            BusinessDetailsBharatConnect::class,
            'business_id',
            'business_id'
        );
    }

    public function invoicePreferences()
    {
        return $this->hasMany(InvoicePreference::class, 'business_id', 'business_id');
    }

    // Relationship: latest invoice
    public function latestInvoice()
    {
        return $this->hasOne(SalesInvoice::class, 'business_id', 'business_id')->latest('created_at');
    }
    public function products()
    {
        return $this->hasMany(ProductsCatalog::class, 'business_id');
    }
    public function businesspage()
    {
        return $this->hasMany(BusinessPageDetail::class, 'business_id');
    }
    public function programjoin()
    {
        return $this->hasMany(ProgramMemberships::class, 'business_id');
    }
}
