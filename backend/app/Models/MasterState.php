<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MasterState extends Model
{
    protected $table = 'master_state';

    protected $fillable = [
        'state_code',
        'state_name',
        'gst_code',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];
}
