<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Visit;
use Illuminate\Http\Request;

class PublicVisitController extends Controller
{
    /**
     * Check in a visitor using the QR token.
     */
    public function checkIn(string $token)
    {
        $visit = Visit::with(['visitorCard', 'visitor'])
            ->whereHas('visitorCard', function ($query) use ($token) {
                $query->where('qr_token', $token);
            })
            ->where('status', 'Expected')
            ->latest()
            ->first();

        if (!$visit) {
            return response()->json([
                'message' => 'No active visit found for this visitor card.',
            ], 404);
        }

        /*
         * Update the Visit record.
         */
        $visit->update([
            'status' => 'Inside',
            'checked_in_at' => now(),
        ]);

        /*
         * Keep the Visitor record synchronized.
         */
        if ($visit->visitor) {
            $visit->visitor->update([
                'status' => 'Inside',
                'checked_in_at' => $visit->checked_in_at,
            ]);
        }

        return response()->json([
            'message' => 'Visitor checked in successfully.',
            'data' => [
                'visit' => $visit->fresh(),
                'visitor' => $visit->visitor?->fresh(),
                'card_code' => $visit->visitorCard->card_code,
            ],
        ]);
    }

    /**
     * Check out a visitor using the QR token.
     *
     * After checkout, the physical visitor card becomes reusable.
     */
    public function checkOut(string $token)
    {
        $visit = Visit::with(['visitorCard', 'visitor'])
            ->whereHas('visitorCard', function ($query) use ($token) {
                $query->where('qr_token', $token);
            })
            ->where('status', 'Inside')
            ->latest()
            ->first();

        if (!$visit) {
            return response()->json([
                'message' => 'No checked-in visitor found for this visitor card.',
            ], 404);
        }

        /*
         * Update the Visit record.
         */
        $visit->update([
            'status' => 'Checked Out',
            'checked_out_at' => now(),
        ]);

        /*
         * Keep the Visitor record synchronized.
         */
        if ($visit->visitor) {
            $visit->visitor->update([
                'status' => 'Checked Out',
                'checked_out_at' => $visit->checked_out_at,
            ]);
        }

        /*
         * The physical visitor card can now be reused.
         */
        $visit->visitorCard->update([
            'status' => 'Available',
        ]);

        return response()->json([
            'message' => 'Visitor checked out successfully. Visitor card is now available.',
            'data' => [
                'visit' => $visit->fresh(),
                'visitor' => $visit->visitor?->fresh(),
                'card_code' => $visit->visitorCard->card_code,
                'card_status' => $visit->visitorCard->fresh()->status,
            ],
        ]);
    }
}