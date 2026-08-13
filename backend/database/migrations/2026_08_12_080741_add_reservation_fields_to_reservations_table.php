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
        Schema::table('reservations', function (Blueprint $table) {
            $table->foreignId('user_id')
                ->after('id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->foreignId('facility_id')
                ->after('user_id')
                ->constrained('facilities')
                ->restrictOnDelete();

            $table->date('date')->after('facility_id');

            $table->time('start_time')->after('date');

            $table->time('end_time')->after('start_time');

            $table->unsignedInteger('participants')
                ->nullable()
                ->after('end_time');

            $table->text('purpose')->after('participants');

            $table->text('remarks')
                ->nullable()
                ->after('purpose');

            $table->string('status')
                ->default('Pending')
                ->after('remarks');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropForeign(['facility_id']);

            $table->dropColumn([
                'user_id',
                'facility_id',
                'date',
                'start_time',
                'end_time',
                'participants',
                'purpose',
                'remarks',
                'status',
            ]);
        });
    }
};