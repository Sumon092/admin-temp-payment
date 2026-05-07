<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleBasedAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_open_admin_dashboard_and_is_redirected(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('admin.dashboard'))
            ->assertRedirect(route('overview.index'));
    }

    public function test_non_admin_can_open_overview(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('overview.index'))
            ->assertOk();
    }

    public function test_admin_can_open_admin_dashboard(): void
    {
        $user = User::factory()->admin()->create();

        $this->actingAs($user)
            ->get(route('admin.dashboard'))
            ->assertOk();
    }

    public function test_non_admin_cannot_open_admin_credentials(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('admin.credentials.index'))
            ->assertRedirect(route('overview.index'));
    }

    public function test_default_admin_email_gets_admin_routes_even_if_role_is_user(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@admin.com',
            'role' => 'user',
        ]);

        $this->actingAs($user)
            ->get(route('admin.dashboard'))
            ->assertOk();
    }
}
