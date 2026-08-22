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
        Schema::create('visits', function (Blueprint $table) {
            $table->id();

            // The physical visitor card used for this visit.
            $table->foreignId('visitor_card_id')
                ->constrained('visitor_cards')
                ->restrictOnDelete();

            // Visitor information
            $table->string('first_name');
            $table->string('last_name');
            $table->string('contact');
            $table->string('email')->nullable();
            $table->string('company')->nullable();

            // Visit information
            $table->string('type');
            $table->string('purpose');
            $table->string('employee_to_visit')->nullable();
            $table->string('department')->nullable();

            // Scheduled visit
            $table->date('date');
            $table->time('start_time');
            $table->time('end_time')->nullable();

            // Identification presented
            $table->string('id_presented')->nullable();

            // Actual visit tracking
            $table->dateTime('checked_in_at')->nullable();
            $table->dateTime('checked_out_at')->nullable();

            // Expected → Inside → Checked Out
            $table->string('status')->default('Expected');

            $table->text('remarks')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('visits');
    }
};