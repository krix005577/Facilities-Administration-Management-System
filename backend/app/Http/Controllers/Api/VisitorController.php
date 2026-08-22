<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Visitor;
use App\Models\Visit;
use App\Models\VisitorCard;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VisitorController extends Controller
{
    /**
     * Display a listing of visitors.
     */
    public function index()
    {
        $visitors = Visitor::with([
            'visits' => function ($query) {
                $query->latest();
            },
            'visits.visitorCard',
        ])
        ->latest()
        ->get();

        return response()->json($visitors);
    }

    /**
     * Store a newly created visitor.
     *
     * Visitor ID is generated automatically by the backend.
     *
     * Example:
     * 1  -> V-001
     * 2  -> V-002
     * 15 -> V-015
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'first_name' => [
                'required',
                'string',
                'max:100',
            ],
            'last_name' => [
                'required',
                'string',
                'max:100',
            ],
            'contact' => [
                'required',
                'string',
                'max:50',
            ],
            'email' => [
                'nullable',
                'email',
                'max:255',
            ],
            'company' => [
                'nullable',
                'string',
                'max:255',
            ],
            'type' => [
                'required',
                'string',
                'max:50',
            ],
            'purpose' => [
                'required',
                'string',
            ],
            'employee_to_visit' => [
                'nullable',
                'string',
                'max:255',
            ],
            'department' => [
                'nullable',
                'string',
                'max:255',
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
                'nullable',
                'date_format:H:i',
                'after:start_time',
            ],
            'id_presented' => [
                'nullable',
                'string',
                'max:100',
            ],
            'remarks' => [
                'nullable',
                'string',
            ],
        ]);

        /*
         * Create the visitor first.
         *
         * The database generates the permanent numeric ID.
         */
        $visitor = Visitor::create([
            ...$validated,
            'status' => 'Expected',
            'checked_in_at' => null,
            'checked_out_at' => null,
        ]);

        /*
         * Generate the public Visitor ID from the database ID.
         *
         * Example:
         * 1  -> V-001
         * 2  -> V-002
         * 15 -> V-015
         */
        $visitor->update([
            'visitor_id' => 'V-' . str_pad(
                $visitor->id,
                3,
                '0',
                STR_PAD_LEFT
            ),
        ]);

        return response()->json([
            'message' => 'Visitor registered successfully.',
            'data' => $visitor->fresh(),
        ], 201);
    }

    /**
     * Display the specified visitor.
     */
    public function show(Visitor $visitor)
    {
        return response()->json($visitor);
    }

    /**
     * Update the specified visitor.
     *
     * Visitor ID cannot be manually changed.
     */
    public function update(Request $request, Visitor $visitor)
    {
        $validated = $request->validate([
            'first_name' => [
                'sometimes',
                'required',
                'string',
                'max:100',
            ],
            'last_name' => [
                'sometimes',
                'required',
                'string',
                'max:100',
            ],
            'contact' => [
                'sometimes',
                'required',
                'string',
                'max:50',
            ],
            'email' => [
                'sometimes',
                'nullable',
                'email',
                'max:255',
            ],
            'company' => [
                'sometimes',
                'nullable',
                'string',
                'max:255',
            ],
            'type' => [
                'sometimes',
                'required',
                'string',
                'max:50',
            ],
            'purpose' => [
                'sometimes',
                'required',
                'string',
            ],
            'employee_to_visit' => [
                'sometimes',
                'nullable',
                'string',
                'max:255',
            ],
            'department' => [
                'sometimes',
                'nullable',
                'string',
                'max:255',
            ],
            'date' => [
                'sometimes',
                'required',
                'date',
            ],
            'start_time' => [
                'sometimes',
                'required',
                'date_format:H:i',
            ],
            'end_time' => [
                'sometimes',
                'nullable',
                'date_format:H:i',
                'after:start_time',
            ],
            'id_presented' => [
                'sometimes',
                'nullable',
                'string',
                'max:100',
            ],
            'remarks' => [
                'sometimes',
                'nullable',
                'string',
            ],
        ]);

        /*
         * Never allow the public Visitor ID to be changed
         * through the update endpoint.
         */
        unset($validated['visitor_id']);

        $visitor->update($validated);

        return response()->json([
            'message' => 'Visitor updated successfully.',
            'data' => $visitor->fresh(),
        ]);
    }

    /**
     * Remove the specified visitor.
     *
     * Visitor records should normally be retained as history.
     */
    public function destroy(Visitor $visitor)
    {
        $visitor->delete();

        return response()->json([
            'message' => 'Visitor deleted successfully.',
        ]);
    }

    /**
     * Check in a visitor.
     */
    public function checkIn(Visitor $visitor)
    {
        if ($visitor->status === 'Checked Out') {
            return response()->json([
                'message' => 'This visitor has already checked out.',
            ], 422);
        }

        if ($visitor->status === 'Inside') {
            return response()->json([
                'message' => 'This visitor is already checked in.',
            ], 422);
        }

        $result = DB::transaction(function () use ($visitor) {

            $checkedInAt = now();

            $visitor->update([
                'status' => 'Inside',
                'checked_in_at' => $checkedInAt,
            ]);

            $visit = Visit::with('visitorCard')
                ->where('visitor_id', $visitor->id)
                ->where('status', 'Expected')
                ->latest()
                ->first();

            if (!$visit) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'visitor' => 'No active visit was found for this visitor.',
                ]);
            }

            $visit->update([
                'status' => 'Inside',
                'checked_in_at' => $checkedInAt,
            ]);

            return [
                'visitor' => $visitor->fresh(),
                'visit' => $visit->fresh(),
            ];
        });

        return response()->json([
            'message' => 'Visitor checked in successfully.',
            'data' => $result['visitor'],
        ]);
    }

    /**
     * Check out a visitor.
     */
    public function checkOut(Visitor $visitor)
    {
        if ($visitor->status === 'Expected') {
            return response()->json([
                'message' => 'This visitor has not been checked in yet.',
            ], 422);
        }

        if ($visitor->status === 'Checked Out') {
            return response()->json([
                'message' => 'This visitor has already checked out.',
            ], 422);
        }

        $result = DB::transaction(function () use ($visitor) {

            $checkedOutAt = now();

            $visit = Visit::with('visitorCard')
                ->where('visitor_id', $visitor->id)
                ->where('status', 'Inside')
                ->latest()
                ->first();

            if (!$visit) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'visitor' => 'No active checked-in visit was found for this visitor.',
                ]);
            }

            $visit->update([
                'status' => 'Checked Out',
                'checked_out_at' => $checkedOutAt,
            ]);

            $visitor->update([
                'status' => 'Checked Out',
                'checked_out_at' => $checkedOutAt,
            ]);

            if ($visit->visitorCard) {
                $visit->visitorCard->update([
                    'status' => 'Available',
                ]);
            }

            return [
                'visitor' => $visitor->fresh(),
                'visit' => $visit->fresh(),
                'card' => $visit->visitorCard?->fresh(),
            ];
        });

        return response()->json([
            'message' => 'Visitor checked out successfully. Visitor card is now available.',
            'data' => $result['visitor'],
        ]);
    }
}