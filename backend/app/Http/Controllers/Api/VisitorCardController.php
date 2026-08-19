<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\VisitorCard;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class VisitorCardController extends Controller
{
    /**
     * Display all visitor cards.
     */
    public function index()
    {
        $cards = VisitorCard::latest()->get();

        return response()->json($cards);
    }

    /**
     * Create a new visitor card.
     *
     * Example:
     * 1 -> VIS-001
     * 2 -> VIS-002
     * 15 -> VIS-015
     */
    public function store()
    {
        $card = DB::transaction(function () {

            $lastCard = VisitorCard::where(
                'card_code',
                'like',
                'V-%'
            )
                ->orderByDesc('id')
                ->lockForUpdate()
                ->first();

            $nextNumber = 1;

            if ($lastCard) {
                $number = (int) str_replace(
                    'V-',
                    '',
                    $lastCard->card_code
                );

                $nextNumber = $number + 1;
            }

            $cardCode = 'V-' . str_pad(
                $nextNumber,
                3,
                '0',
                STR_PAD_LEFT
            );

            $card = VisitorCard::create([
                'card_code' => $cardCode,
                'qr_token' => Str::random(64),
                'status' => 'Available',
            ]);

            return $card;
        });

        return response()->json([
            'message' => 'Visitor card created successfully.',
            'data' => $card->fresh(),
        ], 201);
    }

    /**
     * Display a specific visitor card.
     */
    public function show(VisitorCard $visitorCard)
    {
        return response()->json($visitorCard);
    }

    /**
     * Delete a visitor card.
     */
    public function destroy(VisitorCard $visitorCard)
    {
        if ($visitorCard->status === 'Issued') {
            return response()->json([
                'message' => 'Issued visitor cards cannot be deleted.',
            ], 422);
        }

        if ($visitorCard->visits()->exists()) {
            return response()->json([
                'message' => 'This visitor card has visit history and cannot be deleted.',
            ], 422);
        }

        $visitorCard->delete();

        return response()->json([
            'message' => 'Visitor card deleted successfully.',
        ]);
    }
}