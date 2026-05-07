<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Template default admin account often predates the `role` column and ends up as `user`.
     */
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'role')) {
            return;
        }

        DB::table('users')->where('email', 'admin@admin.com')->update(['role' => 'admin']);
    }

    public function down(): void
    {
        //
    }
};
