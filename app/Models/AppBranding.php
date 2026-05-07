<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Singleton row (id = 1): dashboard branding persisted for the whole app.
 */
class AppBranding extends Model
{
    protected $fillable = [
        'app_name',
        'logo_path',
        'favicon_path',
    ];

    /**
     * @return array{app_name: string, logo_url: string|null, favicon_url: string|null}
     */
    public function toSharedArray(): array
    {
        return [
            'app_name' => $this->app_name,
            'logo_url' => $this->publicUrlForPath($this->logo_path),
            'favicon_url' => $this->publicUrlForPath($this->favicon_path),
        ];
    }

    public static function current(): self
    {
        return static::query()->firstOrCreate(
            ['id' => 1],
            [
                'app_name' => (string) config('app.name', 'Laravel'),
                'logo_path' => null,
                'favicon_path' => null,
            ],
        );
    }

    /**
     * Root-relative URL so previews work when the browser host differs from APP_URL
     * (e.g. localhost vs 127.0.0.1). Requires `php artisan storage:link`.
     */
    private function publicUrlForPath(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        $normalized = ltrim(str_replace('\\', '/', $path), '/');
        $base = '/storage/'.$normalized;
        $v = $this->updated_at?->getTimestamp();

        return $v !== null ? $base.'?v='.$v : $base;
    }
}
