<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UqcsMaster extends Model
{
    use HasFactory;

    protected $table = 'uqcs_master';

    protected $primaryKey = 'id';

    protected $fillable = [
        'uqc_code',
        'quantity_description'
    ];
}
