<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Reservation;
use App\Models\User;

class ReservationActivityLog extends Model
{
    protected $fillable = [
        'reservation_id',
        'user_id',
        'action',
        'description',
        'old_status',
        'new_status',
        'remarks',
    ];

    public function reservation()
    {
        return $this->belongsTo(Reservation::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}