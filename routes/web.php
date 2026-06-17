<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AttendanceLogController;
use App\Http\Controllers\FailedLogController;

// Redirect homepage to login
Route::redirect('/', '/login')->name('home');

// Protected routes
Route::middleware(['auth'])->group(function () {

    Route::get('/attendancelogs', [AttendanceLogController::class, 'index'])
        ->name('attendancelogs');

    Route::get('/attendancelogs/data', [AttendanceLogController::class, 'getAttendanceLogs'])
        ->name('attendancelogs.data');

    Route::get('/attendancelogs/new',[AttendanceLogController::class, 'getNewAttendanceLogs']);

    Route::get('/failedlogs', [FailedLogController::class, 'index'])
        ->name('failedlogs');

    Route::get('/failedlogs/data', [FailedLogController::class, 'getFailedLogs'])
        ->name('failedlogs.data');

    Route::get('/failedlogs/new', [FailedLogController::class, 'getNewFailedLogs']);
});

require __DIR__ . '/settings.php';
