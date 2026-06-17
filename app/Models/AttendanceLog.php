<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttendanceLog extends Model
{
    protected $connection = 'sqlsrv_biometrics';

    protected $table = 'dbo.AttendanceLogs';

    protected $primaryKey = 'ID';

    public $timestamps = false;

    protected $casts = [
        'LogTime' => 'datetime',
    ];

    public function employee()
    {
        return $this->belongsTo(
            Employee::class,
            'BioID',
            'bioID'  
        );
    }
}