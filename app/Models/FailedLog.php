<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Employee;

class FailedLog extends Model
{
    protected $connection = 'sqlsrv_biometrics';

    protected $table = 'AttendanceFailedAttempts';

    protected $primaryKey = 'Id';

    public $timestamps = false;

    protected $fillable = [
        'BioId',
        'TerminalId',
        'AttemptTime',
    ];

    protected $casts = [
        'AttemptTime' => 'datetime',
    ];

    public function employee()
    {
        return $this->belongsTo(
            Employee::class,
            'BioId',
            'bioID'
        );
    }
}
