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
        Schema::table('visitors', function (Blueprint $table) {
            $table->string('visitor_id')->unique()->after('id');

            $table->string('first_name');
            $table->string('last_name');
            $table->string('contact');
            $table->string('email')->nullable();
            $table->string('company')->nullable();

            $table->string('type');
            $table->string('purpose');

            $table->string('employee_to_visit')->nullable();
            $table->string('department')->nullable();

            $table->date('date');
            $table->time('start_time');
            $table->time('end_time')->nullable();

            $table->string('id_presented')->nullable();

            $table->dateTime('checked_in_at')->nullable();
            $table->dateTime('checked_out_at')->nullable();

            $table->string('status')->default('Expected');
            $table->text('remarks')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('visitors', function (Blueprint $table) {
            $table->dropColumn([
                'visitor_id',
                'first_name',
                'last_name',
                'contact',
                'email',
                'company',
                'type',
                'purpose',
                'employee_to_visit',
                'department',
                'date',
                'start_time',
                'end_time',
                'id_presented',
                'checked_in_at',
                'checked_out_at',
                'status',
                'remarks',
            ]);
        });
    }
};