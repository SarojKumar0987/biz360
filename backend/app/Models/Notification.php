<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Notification extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'notification';
    protected $primaryKey = 'notification_id';
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'notification_id',
        'business_id',
        'event_type',
        'entity_type',
        'entity_id',
        'icon',
        'title',
        'description',
        'channel',
        'is_read',
        'read_at',
        'triggered_at',
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'read_at' => 'datetime',
        'triggered_at' => 'datetime',
    ];

    public function business()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }
}
