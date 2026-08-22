<?php

namespace Database\Seeders;

use App\Models\VisitorCard;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class VisitorCardSeeder extends Seeder
{
    /**
     * Create the reusable physical visitor cards.
     */
    public function run(): void
    {
        for ($i = 1; $i <= 10; $i++) {
            VisitorCard::firstOrCreate(
                [
                    'card_code' => 'V-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                ],
                [
                    'qr_token' => Str::random(64),
                    'status' => 'Available',
                ]
            );
        }
    }
}