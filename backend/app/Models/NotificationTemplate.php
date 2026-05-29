<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class NotificationTemplate extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'notification_template';
    protected $primaryKey = 'template_id';
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'template_id',
        'event_type',
        'channel',
        'subject',
        'icon',
        'template_body',
        'variables',
        'is_active',
    ];

    protected $casts = [
        'variables' => 'array',
        'is_active' => 'boolean',
    ];
}
