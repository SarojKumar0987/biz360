<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MasterHsnSac extends Model
{
    use HasFactory;

    protected $table = 'master_hsn_sac';
    protected $primaryKey = 'hsn_sac_id';
    public $incrementing = true;
    protected $keyType = 'int';
    protected $fillable = [
        'hsn_sac',
        'sector',
        'category',
        'detailed_description',
        'supported_gst_rates',
    ];

    protected $casts = [
        'hsn_sac_id' => 'integer',
        'supported_gst_rates' => 'array',
    ];
}
