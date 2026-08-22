<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('visitor_cards', function (Blueprint $table) {
            $table->id();

            // Public/card identifier.
            // Example: V-001
            $table->string('card_code')->unique();

            // Random token used by the QR code.
            // Do not put visitor personal information in the QR.
            $table->string('qr_token')->unique();

            // Available = ready to be issued
            // Issued = currently assigned to an active visit
            $table->string('status')->default('Available');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('visitor_cards');
    }
};