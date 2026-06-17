<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    protected $connection = 'sqlsrv_hrm';

    protected $table = 'dbo.tblEmployee';

    protected $primaryKey = 'bioID';

    public $timestamps = false;

    protected $fillable = [
        'bioID',
        'LastName',
        'FirstName',
        'Middle',
        'NameExt',
    ];
}