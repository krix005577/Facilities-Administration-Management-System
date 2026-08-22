<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
|--------------------------------------------------------------------------
| Reservation Status Scheduler
|--------------------------------------------------------------------------
|
| Automatically checks reservation schedules every minute so statuses
| can transition between Pending, Expired, Approved, In Use, and Completed.
|
*/

Schedule::command('reservations:update-statuses')
    ->everyMinute()
    ->withoutOverlapping();
