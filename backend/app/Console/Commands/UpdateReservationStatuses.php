<?php

namespace App\Console\Commands;

use App\Models\Reservation;
use App\Models\ReservationActivityLog;
use Carbon\Carbon;
use Illuminate\Console\Command;

class UpdateReservationStatuses extends Command
{
    protected $signature = 'reservations:update-statuses';

    protected $description = 'Update reservation statuses based on their schedule';

    public function handle()
    {
        $now = Carbon::now('Asia/Manila');

        $reservations = Reservation::whereIn('status', [
            'Pending',
            'Approved',
            'In Use',
        ])->get();

        foreach ($reservations as $reservation) {
            $start = Carbon::parse(
                $reservation->date->format('Y-m-d') .
                ' ' .
                $reservation->start_time,
                'Asia/Manila'
            );

            $end = Carbon::parse(
                $reservation->date->format('Y-m-d') .
                ' ' .
                $reservation->end_time,
                'Asia/Manila'
            );

            /*
             * ----------------------------------------------------------
             * Pending -> Expired
             * ----------------------------------------------------------
             * A pending reservation is considered expired when its
             * scheduled usage period has already ended without being
             * approved.
             */
            if (
                $reservation->status === 'Pending' &&
                $now->greaterThanOrEqualTo($end)
            ) {
                $this->updateStatus(
                    $reservation,
                    'Expired',
                    'Reservation expired',
                    'Pending reservation expired because its scheduled usage period has ended without approval.'
                );

                continue;
            }

            /*
             * ----------------------------------------------------------
             * Approved -> In Use
             * ----------------------------------------------------------
             */
            if (
                $reservation->status === 'Approved' &&
                $now->greaterThanOrEqualTo($start) &&
                $now->lessThan($end)
            ) {
                $this->updateStatus(
                    $reservation,
                    'In Use',
                    'Reservation in use',
                    'Reservation is currently in use.'
                );

                continue;
            }

            /*
             * ----------------------------------------------------------
             * In Use -> Completed
             * ----------------------------------------------------------
             */
            if (
                $reservation->status === 'In Use' &&
                $now->greaterThanOrEqualTo($end)
            ) {
                $this->updateStatus(
                    $reservation,
                    'Completed',
                    'Reservation completed',
                    'Reservation usage period has ended.'
                );
            }
        }

        $this->info('Reservation statuses updated successfully.');

        return self::SUCCESS;
    }

    private function updateStatus(
        Reservation $reservation,
        string $newStatus,
        string $action,
        string $description
    ): void {
        $oldStatus = $reservation->status;

        $reservation->update([
            'status' => $newStatus,
        ]);

        ReservationActivityLog::create([
            'reservation_id' => $reservation->id,
            'user_id' => null,
            'action' => $action,
            'description' => $description,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'remarks' => null,
        ]);
    }
}