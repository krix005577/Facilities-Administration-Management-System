<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ReservationActivityLog;
use Illuminate\Http\Request;

class ReservationActivityLogController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'admin') {
            return response()->json([
                'message' => 'Only Admin users can view reservation activity logs.',
            ], 403);
        }

        $logs = ReservationActivityLog::with([
            'reservation.facility',
            'reservation.user',
            'user',
        ])
            ->latest()
            ->get();

        return response()->json($logs);
    }
}