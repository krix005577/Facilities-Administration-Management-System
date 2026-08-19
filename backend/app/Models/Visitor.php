<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;


class Visitor extends Model
{
    protected $fillable = [
        'visitor_id',
        'first_name',
        'last_name',
        'contact',
        'email',
        'company',
        'type',
        'purpose',
        'employee_to_visit',
        'department',
        'date',
        'start_time',
        'end_time',
        'id_presented',
        'checked_in_at',
        'checked_out_at',
        'status',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'checked_in_at' => 'datetime',
            'checked_out_at' => 'datetime',
        ];
    }

    /**
     * A visitor can have many visit history records.
     */
    public function visits(): HasMany
    {
        return $this->hasMany(Visit::class);
    }
    
}