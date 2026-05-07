<?php

namespace App\Providers;

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        $this->ensurePublicStorageLinkExists();
    }

    /**
     * Profile (and other) uploads use disk `public` URLs under `/storage/...`, which require
     * `public/storage` → `storage/app/public`. New clones often skip `storage:link`, so images 404.
     */
    private function ensurePublicStorageLinkExists(): void
    {
        if (File::exists(public_path('storage'))) {
            return;
        }

        if (! File::isDirectory(storage_path('app/public'))) {
            return;
        }

        try {
            Artisan::call('storage:link');
        } catch (\Throwable) {
            // Read-only or custom deploy: run `php artisan storage:link` on the server.
        }
    }
}
