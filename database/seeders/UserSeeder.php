<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Seed default admin and user accounts (MySQL).
     */
    public function run(): void
    {
        $password = '12345678';

        User::updateOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name' => 'Admin',
                'role' => 'admin',
                'password' => $password,
                'email_verified_at' => now(),
            ],
        );

        User::updateOrCreate(
            ['email' => 'user@user.com'],
            [
                'name' => 'User',
                'role' => 'user',
                'password' => $password,
                'email_verified_at' => now(),
            ],
        );
    }
}
