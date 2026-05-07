<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable([
    'name',
    'email',
    'username',
    'role',
    'is_active',
    'plan_credits',
    'credits_used',
    'remaining_credits',
    'region',
    'timezone',
    'preferences',
    'password',
    'google_id',
    'avatar',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'preferences' => 'array',
            'is_active' => 'boolean',
            'plan_credits' => 'integer',
            'credits_used' => 'integer',
            'remaining_credits' => 'integer',
        ];
    }

    public function isAdmin(): bool
    {
        if ($this->role === 'admin') {
            return true;
        }

        $email = strtolower((string) ($this->email ?? ''));
        if ($email === '') {
            return false;
        }

        foreach (config('admin.emails', []) as $adminEmail) {
            if ($email === strtolower((string) $adminEmail)) {
                return true;
            }
        }

        return false;
    }

    /** Default Inertia home after login, verification, etc. */
    public function homeUrl(): string
    {
        return $this->isAdmin() ? route('admin.dashboard') : route('overview.index');
    }
}
