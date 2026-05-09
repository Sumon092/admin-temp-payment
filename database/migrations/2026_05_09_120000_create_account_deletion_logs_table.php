<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('account_deletion_logs', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('subject_user_id')->nullable();
            $table->string('name');
            $table->string('email');
            $table->string('removal_type')->default('permanent'); // soft | permanent
            $table->unsignedBigInteger('admin_id')->nullable();
            $table->string('admin_name')->nullable();
            $table->text('reason')->nullable();
            $table->timestamps();
            $table->index(['removal_type', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('account_deletion_logs');
    }
};
