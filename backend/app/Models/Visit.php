<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Visit extends Model
{
    protected $fillable = [
        'visitor_id',
        'visitor_card_id',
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

    public function visitor(): BelongsTo
    {
        return $this->belongsTo(Visitor::class);
    }

    public function visitorCard(): BelongsTo
    {
        return $this->belongsTo(VisitorCard::class);
    }
}