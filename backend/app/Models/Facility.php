<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Facility extends Model
{
    //
    use HasFactory;

    protected $fillable = [

        'facility_code',
        'name',
        'category',
        'description',
        'location',
        'capacity',
        'available_hours',
        'equipment',
        'image_path',
        'status',
        'is_archived',

    ];  

}
