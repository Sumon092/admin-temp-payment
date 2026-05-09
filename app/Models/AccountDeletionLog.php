<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AccountDeletionLog extends Model
{
    protected $fillable = [
        'subject_user_id',
        'name',
        'email',
        'removal_type',
        'admin_id',
        'admin_name',
        'reason',
    ];

    protected $casts = [
        'subject_user_id' => 'integer',
        'admin_id'        => 'integer',
    ];
}
