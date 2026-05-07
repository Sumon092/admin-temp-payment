<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('username')->nullable()->unique()->after('name');
            $table->boolean('is_active')->default(true)->after('role');
            $table->unsignedInteger('plan_credits')->default(500)->after('is_active');
            $table->unsignedInteger('credits_used')->default(0)->after('plan_credits');
            $table->unsignedInteger('remaining_credits')->default(500)->after('credits_used');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique(['username']);
            $table->dropColumn([
                'username',
                'is_active',
                'plan_credits',
                'credits_used',
                'remaining_credits',
            ]);
        });
    }
};
