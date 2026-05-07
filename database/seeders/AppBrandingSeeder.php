<?php

namespace Database\Seeders;

use App\Models\AppBranding;
use Illuminate\Database\Seeder;

class AppBrandingSeeder extends Seeder
{
    public function run(): void
    {
        AppBranding::query()->firstOrCreate(
            ['id' => 1],
            [
                'app_name' => (string) config('app.name', 'Laravel'),
                'logo_path' => null,
                'favicon_path' => null,
            ],
        );
    }
}
