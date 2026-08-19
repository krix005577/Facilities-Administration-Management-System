<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use App\Models\Reservation;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    /**
     * Display a listing of the reservations.
     */
    public function index()
    {
        $reservations = Reservation::with(['user', 'facility'])
            ->latest()
            ->get()
            ->map(function ($reservation) {
                return [
                    ...$reservation->toArray(),
                    'created_at' => $reservation->created_at,
                ];
            });

        return response()->json($reservations);
    }

    /**
     * Store a newly created reservation.
     */
    public function store(Request $request)
    {
        $user = $request->user();

        // Only HR can create reservations.
        if (!$user || $user->role !== 'hr') {
            return response()->json([
                'message' => 'Only HR users can create reservations.',
            ], 403);
        }

        $validated = $request->validate([
            'facility_id' => [
                'required',
                'integer',
                'exists:facilities,id',
            ],
            'date' => [
                'required',
                'date',
            ],
            'start_time' => [
                'required',
                'date_format:H:i',
            ],
            'end_time' => [
                'required',
                'date_format:H:i',
                'after:start_time',
            ],
            'participants' => [
                'nullable',
                'integer',
                'min:1',
            ],
            'purpose' => [
                'required',
                'string',
            ],
            'remarks' => [
                'nullable',
                'string',
            ],
        ]);

        $facility = Facility::where('id', $validated['facility_id'])
            ->where('is_archived', false)
            ->where('status', 'Available')
            ->first();

        if (!$facility) {
            return response()->json([
                'message' => 'The selected facility is not available.',
            ], 422);
        }
        // makes sure participants doesnt exceed into participants limit of the facility
        if (
                $validated['participants'] !== null &&
                $validated['participants'] > $facility->capacity
            ) {
                return response()->json([
                    'message' => "The number of participants exceeds the facility capacity of {$facility->capacity}.",
                ], 422);
            }

        //Check time overlaping
        $overlappingReservation = Reservation::where('facility_id', $facility->id)
            ->where('date', $validated['date'])
            ->whereIn('status', ['Pending', 'Approved'])
            ->where(function ($query) use ($validated) {
                $query->where('start_time', '<', $validated['end_time'])
                    ->where('end_time', '>', $validated['start_time']);
            })
            ->first();

        if ($overlappingReservation) {
            return response()->json([
                'message' => 'The selected facility is already reserved during the requested time.',
            ], 422);
        }

        $reservation = Reservation::create([
            'user_id' => $user->id,
            'facility_id' => $facility->id,
            'date' => $validated['date'],
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'participants' => $validated['participants'] ?? null,
            'purpose' => $validated['purpose'],
            'remarks' => $validated['remarks'] ?? null,
            'status' => 'Pending',
        ]);

        return response()->json([
            'message' => 'Reservation created successfully.',
            'data' => $reservation->load(['user', 'facility']),
        ], 201);
    }

    /**
     * Display the specified reservation.
     */
    public function show(Reservation $reservation)
    {
        return response()->json(
            $reservation->load(['user', 'facility'])
        );
    }

    /**
     * Update the specified reservation.
     */
    public function update(Request $request, Reservation $reservation)
    {
        $user = $request->user();

        if (!$user || !in_array($user->role, ['hr', 'admin'])) {
            return response()->json([
                'message' => 'You are not authorized to update reservations.',
            ], 403);
        }

        // Admin status update: Approve or Reject
        if ($request->has('status') && $request->keys() === ['status', 'rejection_reason']
            || $request->has('status') && $request->keys() === ['status']) {

            if ($user->role !== 'admin') {
                return response()->json([
                    'message' => 'Only Admin users can approve or reject reservations.',
                ], 403);
            }

            $validated = $request->validate([
                'status' => [
                    'required',
                    'in:Pending,Approved,Rejected',
                ],
                'rejection_reason' => [
                    'nullable',
                    'string',
                    'required_if:status,Rejected',
                ],
            ]);

            $reservation->update([
                'status' => $validated['status'],
                'rejection_reason' =>
                    $validated['status'] === 'Rejected'
                        ? $validated['rejection_reason']
                        : null,
            ]);

            return response()->json([
                'message' => 'Reservation status updated successfully.',
                'data' => $reservation->fresh()->load(['user', 'facility']),
            ]);
        }

        // HR/Admin reservation details update
        $validated = $request->validate([
            'facility_id' => [
                'required',
                'integer',
                'exists:facilities,id',
            ],
            'date' => [
                'required',
                'date',
            ],
            'start_time' => [
                'required',
                'date_format:H:i',
            ],
            'end_time' => [
                'required',
                'date_format:H:i',
                'after:start_time',
            ],
            'participants' => [
                'nullable',
                'integer',
                'min:1',
            ],
            'purpose' => [
                'required',
                'string',
            ],
            'remarks' => [
                'nullable',
                'string',
            ],
        ]);

        $facility = Facility::where('id', $validated['facility_id'])
            ->where('is_archived', false)
            ->where('status', 'Available')
            ->first();

        if (!$facility) {
            return response()->json([
                'message' => 'The selected facility is not available.',
            ], 422);
        }

        if (
            $validated['participants'] !== null &&
            $validated['participants'] > $facility->capacity
        ) {
            return response()->json([
                'message' => "The number of participants exceeds the facility capacity of {$facility->capacity}.",
            ], 422);
        }

        $overlappingReservation = Reservation::where('facility_id', $facility->id)
            ->where('date', $validated['date'])
            ->where('id', '!=', $reservation->id)
            ->whereIn('status', ['Pending', 'Approved'])
            ->where(function ($query) use ($validated) {
                $query->where('start_time', '<', $validated['end_time'])
                    ->where('end_time', '>', $validated['start_time']);
            })
            ->first();

        if ($overlappingReservation) {
            return response()->json([
                'message' => 'The selected facility is already reserved during the requested time.',
            ], 422);
        }

        $reservation->update([
            'facility_id' => $facility->id,
            'date' => $validated['date'],
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'participants' => $validated['participants'] ?? null,
            'purpose' => $validated['purpose'],
            'remarks' => $validated['remarks'] ?? null,
        ]);

        return response()->json([
            'message' => 'Reservation updated successfully.',
            'data' => $reservation->fresh()->load(['user', 'facility']),
        ]);
    }
    /**
     * Cancel the specified reservation.
     */
    public function destroy(Request $request, Reservation $reservation)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'hr') {
            return response()->json([
                'message' => 'Only HR users can cancel reservations.',
            ], 403);
        }

        // HR can only cancel their own reservations.
        if ($reservation->user_id !== $user->id) {
            return response()->json([
                'message' => 'You can only cancel your own reservations.',
            ], 403);
        }

        // Only Pending or Approved reservations can be cancelled.
        if (!in_array($reservation->status, ['Pending', 'Approved'])) {
            return response()->json([
                'message' => 'Only Pending or Approved reservations can be cancelled.',
            ], 422);
        }

        $reservation->update([
            'status' => 'Cancelled',
        ]);

        return response()->json([
            'message' => 'Reservation cancelled successfully.',
            'data' => $reservation->fresh()->load(['user', 'facility']),
        ]);
    }
}