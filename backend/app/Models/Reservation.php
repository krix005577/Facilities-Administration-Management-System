<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;
use App\Models\Facility;
use App\Models\ReservationActivityLog;

class Reservation extends Model
{
    protected $fillable = [
        'user_id',
        'facility_id',
        'date',
        'start_time',
        'end_time',
        'participants',
        'purpose',
        'remarks',
        'status',
        'rejection_reason',
    ];

    protected $casts = [
        'date' => 'date',
        'participants' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function facility()
    {
        return $this->belongsTo(Facility::class);
    }

    public function activityLogs()
    {
        return $this->hasMany(ReservationActivityLog::class)
            ->with('user')
            ->latest();
    }
}