<?php

use App\Http\Controllers\Api\FacilityController;
use Illuminate\Support\Facades\Route;

Route::apiResource('facilities', FacilityController::class);