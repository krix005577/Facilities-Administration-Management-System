<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\VisitorCard;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Visitor;

class PublicVisitorController extends Controller
{
    /**
     * Look up a visitor card using the secure QR token.
     *
     * This endpoint is public because visitors do not need
     * an HR/Admin account to access the registration form.
     */
    public function card(string $token)
    {
        $visitorCard = VisitorCard::where('qr_token', $token)->first();

        if (!$visitorCard) {
            return response()->json([
                'message' => 'Invalid visitor QR code.',
            ], 404);
        }

        if ($visitorCard->status !== 'Available') {
            return response()->json([
                'message' => 'This visitor card is currently unavailable.',
            ], 409);
        }

        return response()->json([
            'message' => 'Visitor card is valid.',
            'data' => [
                'card_code' => $visitorCard->card_code,
            ],
        ]);
    }
    /**
     * Register a new visit using a visitor card QR token.
     */
    public function register(Request $request, string $token)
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

        $result = DB::transaction(function () use ($token, $validated) {

        /*
        * Lock the physical visitor card while registration
        * is being processed.
        */
        $visitorCard = VisitorCard::where('qr_token', $token)
            ->lockForUpdate()
            ->first();

        if (!$visitorCard) {
            abort(response()->json([
                'message' => 'Invalid visitor QR code.',
            ], 404));
        }

        if ($visitorCard->status !== 'Available') {
            abort(response()->json([
                'message' => 'This visitor card is currently unavailable.',
            ], 409));
        }

        /*
        * ============================================================
        * 1. CREATE VISITOR
        * ============================================================
        *
        * This is the record that will appear in the existing
        * Visitor Management / Visitor List module.
        */
        $visitor = \App\Models\Visitor::create([
            ...$validated,
            'status' => 'Expected',
            'checked_in_at' => null,
            'checked_out_at' => null,
        ]);

        /*
        * Generate Visitor ID.
        *
        * Example:
        * 1 -> V-001
        * 2 -> V-002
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

        /*
        * ============================================================
        * 2. CREATE VISIT HISTORY
        * ============================================================
        *
        * This connects the Visitor to the physical Visitor Card.
        */
        $visit = $visitor->visits()->create([
            ...$validated,

            'visitor_id' => $visitor->id,
            'visitor_card_id' => $visitorCard->id,

            'status' => 'Expected',
            'checked_in_at' => null,
            'checked_out_at' => null,
        ]);

        /*
        * ============================================================
        * 3. ISSUE THE PHYSICAL CARD
        * ============================================================
        */
        $visitorCard->update([
            'status' => 'Issued',
        ]);

         return [
            'visitor' => $visitor->fresh(),
            'visit' => $visit->fresh(),
            'card_code' => $visitorCard->card_code,
        ];
    });

    return response()->json([
        'message' => 'Visitor registration successful.',
        'data' => $result,
    ], 201);
    }
}