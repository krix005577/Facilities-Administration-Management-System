<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FacilityController;
use App\Http\Controllers\Api\ReservationController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\VisitorController;
use App\Http\Controllers\Api\PublicVisitorController;
use App\Http\Controllers\Api\PublicVisitController;
use App\Http\Controllers\Api\VisitorCardController;
use App\Http\Controllers\Api\ReservationActivityLogController;

Route::post('/login', [AuthController::class, 'login']);

Route::apiResource('facilities', FacilityController::class);

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/me', [AuthController::class, 'me']);

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('reservations', ReservationController::class);
    
    Route::get('/reservation-activity-logs', [
        ReservationActivityLogController::class,
        'index'
    ]);
    
    Route::apiResource('visitors', VisitorController::class);
    Route::post('/visitors/{visitor}/check-in', [VisitorController::class, 'checkIn']);
    Route::post('/visitors/{visitor}/check-out', [VisitorController::class, 'checkOut']);

    Route::apiResource('visitor-cards', VisitorCardController::class)
    ->only(['index', 'store', 'show', 'destroy']);
});

Route::get('/public/visitor-card/{token}', [
    PublicVisitorController::class,
    'card',
]);
Route::post('/public/visitor-card/{token}/register', [
    PublicVisitorController::class,
    'register',
]);

Route::post('/public/visitor-card/{token}/check-in', [
    PublicVisitController::class,
    'checkIn',
]);

Route::post('/public/visitor-card/{token}/check-out', [
    PublicVisitController::class,
    'checkOut',
]);

