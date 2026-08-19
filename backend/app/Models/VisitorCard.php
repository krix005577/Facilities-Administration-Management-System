<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VisitorCard extends Model
{
    protected $fillable = [
        'card_code',
        'qr_token',
        'status',
    ];

    /**
     * A visitor card can be reused for many visits.
     */
    public function visits(): HasMany
    {
        return $this->hasMany(Visit::class);
    }
}