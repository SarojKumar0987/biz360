<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class ProgramInvite extends Model
{
    use HasFactory;

    protected $table = 'program_invites';
    protected $primaryKey = 'invite_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'invite_id', 'program_id', 'token', 'email', 'phone', 
        'created_by', 'expiry_date', 'max_usage', 'used_count', 
        'auto_approve', 'status'
    ];

    protected $casts = [
        'expiry_date'  => 'datetime',
        'auto_approve' => 'boolean',
        'max_usage'    => 'integer',
        'used_count'   => 'integer',
    ];

    public function program()
    {
        // Links program_invites.program_id to programs.program_id
        return $this->belongsTo(Program::class, 'program_id', 'program_id');
    }

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($model) {
            if (empty($model->invite_id)) $model->invite_id = (string) Str::uuid();
            if (empty($model->token)) $model->token = 'INVITE_' . strtoupper(Str::random(10));
        });
    }
}