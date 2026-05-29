<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class ScheduledNotification extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'scheduled_notification';
    protected $primaryKey = 'schedule_id';
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'schedule_id',
        'business_id',
        'event_type',
        'entity_type',
        'entity_id',
        'trigger_at',
        'channel',
        'status',
    ];

    protected $casts = [
        'trigger_at' => 'datetime',
    ];

    public function business()
    {
        return $this->belongsTo(BusinessProfile::class, 'business_id', 'business_id');
    }
}
