<?php

namespace App\Http\Controllers;

use App\Models\FailedLog;
use Carbon\Carbon;
use Inertia\Inertia;

class FailedLogController extends Controller
{
    public function index()
    {
        return Inertia::render('failedlogs');
    }

    public function getFailedLogs()
    {
        try {
            $lastId = request()->input('lastId');
            $limit = request()->input('limit', 100);

            $query = FailedLog::with('employee')
                ->whereDate('AttemptTime', '>=', '2026-02-01');

            if ($lastId) {
                $query->where('Id', '<', $lastId);
            }

            $logs = $query
                ->orderByDesc('Id')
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
                    'ID' => $log->Id,
                    'FullName' => $fullName,
                    'BioID' => $log->BioId,
                    'LogType' => $log->LogType ?? 'FAILED',
                    'LogTime' => $log->AttemptTime
                        ? Carbon::parse($log->AttemptTime)->format('M d, Y h:i:s A')
                        : '',
                    'TerminalId' => $log->TerminalId,
                ];
            });

            return response()->json([
                'data' => $formatted,
                'lastId' => $logs->count() > 0 ? $logs->last()->Id : null
            ]);

        } catch (\Throwable $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getNewFailedLogs()
    {
        $latestId = request()->input('latestId');

        $query = FailedLog::with('employee')
            ->whereDate('AttemptTime', '>=', '2026-03-01');

        if ($latestId) {
            $query->where('Id', '>', $latestId);
        }

        $logs = $query
            ->orderBy('Id')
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
                'ID' => $log->Id,
                'FullName' => $fullName,
                'BioID' => $log->BioId,
                'LogType' => $log->LogType ?? 'FAILED',
                'LogTime' => $log->AttemptTime
                    ? Carbon::parse($log->AttemptTime)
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