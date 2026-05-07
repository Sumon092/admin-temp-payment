<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SettingsPreferencesTest extends TestCase
{
    use RefreshDatabase;

    public function test_preferences_page_is_displayed(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('admin.settings.preferences'))
            ->assertOk();
    }

    public function test_preferences_can_be_updated(): void
    {
        $user = User::factory()->create([
            'timezone' => 'UTC',
            'region' => null,
            'preferences' => null,
        ]);

        $payload = [
            'timezone' => 'America/New_York',
            'region' => 'europe',
            'notifications_enabled' => false,
            'preferences' => [
                'locale' => 'en_GB',
                'week_starts_on' => 'sunday',
                'date_format' => 'dmy',
            ],
        ];

        $this->actingAs($user)
            ->patch(route('admin.settings.preferences.update'), $payload)
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.settings.preferences'));

        $user->refresh();

        $this->assertSame('America/New_York', $user->timezone);
        $this->assertSame('europe', $user->region);
        $this->assertIsArray($user->preferences);
        $this->assertFalse($user->preferences['email_digest']);
        $this->assertFalse($user->preferences['security_alerts']);
        $this->assertFalse($user->preferences['billing_updates']);
        $this->assertFalse($user->preferences['product_updates']);
        $this->assertFalse($user->preferences['marketing']);
        $this->assertSame('en_GB', $user->preferences['locale']);
    }
}
