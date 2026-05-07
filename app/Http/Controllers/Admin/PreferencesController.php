<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\PreferencesUpdateRequest;
use DateTimeZone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PreferencesController extends Controller
{
    /** @var list<string> */
    private const NOTIFICATION_PREFERENCE_KEYS = [
        'email_digest',
        'security_alerts',
        'billing_updates',
        'product_updates',
        'marketing',
    ];

    public function edit(Request $request): Response
    {
        $user = $request->user();
        $defaults = config('preferences.defaults');
        $preferences = array_merge($defaults, $user->preferences ?? []);

        return Inertia::render('Settings/Preferences', [
            'timezones' => DateTimeZone::listIdentifiers(DateTimeZone::ALL),
            'preferences' => $preferences,
            'timezone' => $user->timezone ?? config('app.timezone'),
            'region' => $user->region,
            'notifications_enabled' => self::notificationsAreEnabled($preferences),
        ]);
    }

    public function update(PreferencesUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $defaults = config('preferences.defaults');
        $mergedPreferences = array_merge(
            $defaults,
            $user->preferences ?? [],
            $validated['preferences'],
        );

        $enabled = $validated['notifications_enabled'];
        foreach (self::NOTIFICATION_PREFERENCE_KEYS as $key) {
            $mergedPreferences[$key] = $enabled;
        }

        $user->forceFill([
            'timezone' => $validated['timezone'],
            'region' => $validated['region'] ?? null,
            'preferences' => $mergedPreferences,
        ])->save();

        return redirect()
            ->route('admin.settings.preferences')
            ->with('success', 'Your preferences were saved.');
    }

    /**
     * @param  array<string, mixed>  $preferences
     */
    private static function notificationsAreEnabled(array $preferences): bool
    {
        foreach (self::NOTIFICATION_PREFERENCE_KEYS as $key) {
            if (! empty($preferences[$key])) {
                return true;
            }
        }

        return false;
    }
}
