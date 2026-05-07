<?php

namespace App\Http\Middleware;

use App\Models\AppBranding;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'creditBased' => (bool) config('stripe-lri.credit_based', false),
            'auth' => [
                'user' => function () use ($request) {
                    $user = $request->user();
                    if ($user === null) {
                        return null;
                    }

                    return array_merge($user->toArray(), [
                        'is_admin' => $user->isAdmin(),
                    ]);
                },
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'impersonation' => [
                'active' => fn () => $request->session()->has('impersonator_id'),
                'admin_name' => fn () => $request->session()->get('impersonator_name'),
            ],
            'branding' => static function (): array {
                if (! Schema::hasTable('app_brandings')) {
                    return [
                        'app_name' => (string) config('app.name', 'Laravel'),
                        'logo_url' => null,
                        'favicon_url' => null,
                    ];
                }

                return AppBranding::current()->toSharedArray();
            },
        ];
    }
}
