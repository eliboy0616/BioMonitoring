<?php

namespace App\Http\Controllers;

use App\Models\AttendanceLog;
use Carbon\Carbon;
use Inertia\Inertia;

class AttendanceLogController extends Controller
{
    public function index()
    {
        return Inertia::render('attendancelogs');
    }

    public function getAttendanceLogs()
    {
        try {
            $lastId = request()->input('lastId');
            $limit = request()->input('limit', 100);

            $query = AttendanceLog::with('employee')
                ->whereDate('LogTime', '>=', '2026-02-01');

            if ($lastId) {
                $query->where('ID', '<', $lastId);
            }

            $logs = $query
                ->orderByDesc('ID')
                ->limit($limit)
                ->get();

            $formatted = $logs->map(function ($log) {
                $employee = $log->employee;

                $fullName = $employee
                    ? trim(
                        $employee->LastName . ', ' .
                            $employee->FirstName . ' ' .
                            $employee->Middle . ' ' .
                            $employee->NameExt
                    )
                    : 'N/A';

                return [
                    'ID' => $log->ID,
                    'FullName' => $fullName,
                    'BioID' => $log->BioID,
                    'LogType' => $log->LogType,
                    'LogTime' => $log->LogTime
                        ? Carbon::parse($log->LogTime)->format('M d, Y h:i:s A')
                        : '',
                    'TerminalId' => $log->TerminalId,
                ];
            });

            return response()->json([
                'data' => $formatted,
                'lastId' => $logs->count() > 0 ? $logs->last()->ID : null
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getNewAttendanceLogs()
    {
        $latestId = request()->input('latestId');

        $query = AttendanceLog::with('employee')
            ->whereDate('LogTime', '>=', '2026-03-01');

        if ($latestId) {
            $query->where('ID', '>', $latestId);
        }

        $logs = $query
            ->orderBy('ID')
            ->get();

        $formatted = $logs->map(function ($log) {

            $employee = $log->employee;

            $fullName = $employee
                ? trim(
                    $employee->LastName . ', ' .
                        $employee->FirstName . ' ' .
                        $employee->Middle . ' ' .
                        $employee->NameExt
                )
                : 'N/A';

            return [
                'ID' => $log->ID,
                'FullName' => $fullName,
                'BioID' => $log->BioID,
                'LogType' => $log->LogType,
                'LogTime' => $log->LogTime
                    ? Carbon::parse($log->LogTime)
                    ->format('M d, Y h:i:s A')
                    : '',
                'TerminalId' => $log->TerminalId,
            ];
        });

        return response()->json([
            'data' => $formatted
        ]);
    }
}
