<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminUsersTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_users_index_is_backed_by_database(): void
    {
        $admin = User::factory()->admin()->create(['name' => 'Admin One']);
        User::factory()->count(2)->create();

        $this->actingAs($admin)
            ->get(route('admin.users.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Users')
                ->has('users.data', 3)
                ->has('signupTrend', 7)
                ->where('stats.totalUsers', 3)
                ->where('stats.activeUsers', 3));
    }

    public function test_admin_can_update_user(): void
    {
        $admin = User::factory()->admin()->create();
        $target = User::factory()->create([
            'name' => 'Before',
            'email' => 'before@example.com',
            'plan_credits' => 500,
            'remaining_credits' => 400,
            'credits_used' => 100,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.users.update', $target), [
                'name' => 'After',
                'email' => 'after@example.com',
                'handle' => 'afterhandle',
                'role' => 'user',
                'is_active' => true,
                'plan_credits' => 600,
                'credits' => 450,
                'credits_used' => 150,
            ])
            ->assertRedirect(route('admin.users.show', $target));

        $target->refresh();
        $this->assertSame('After', $target->name);
        $this->assertSame('after@example.com', $target->email);
        $this->assertSame('afterhandle', $target->username);
        $this->assertSame(600, $target->plan_credits);
        $this->assertSame(450, $target->remaining_credits);
        $this->assertSame(150, $target->credits_used);
    }

    public function test_admin_can_adjust_credits(): void
    {
        $admin = User::factory()->admin()->create();
        $target = User::factory()->create([
            'remaining_credits' => 100,
        ]);

        $this->actingAs($admin)
            ->post(route('admin.users.credits.adjust', $target), [
                'action' => 'add',
                'amount' => 25,
                'reason' => 'Bonus',
            ])
            ->assertRedirect(route('admin.users.show', $target));

        $this->assertSame(125, $target->fresh()->remaining_credits);
    }

    public function test_admin_can_delete_other_user(): void
    {
        $admin = User::factory()->admin()->create();
        $target = User::factory()->create();

        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $target))
            ->assertRedirect(route('admin.users.index'));

        $this->assertNull(User::find($target->id));
    }

    public function test_admin_cannot_delete_self(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $admin))
            ->assertRedirect(route('admin.users.index'));

        $this->assertNotNull(User::find($admin->id));
    }

    public function test_non_admin_cannot_access_admin_users(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('admin.users.index'))
            ->assertRedirect(route('overview.index'));
    }

    public function test_admin_can_impersonate_regular_user(): void
    {
        $admin = User::factory()->admin()->create(['name' => 'Admin Person']);
        $target = User::factory()->create(['name' => 'Member Person']);

        $this->actingAs($admin)
            ->post(route('admin.users.impersonate', $target))
            ->assertRedirect(route('overview.index'));

        $this->assertAuthenticatedAs($target);
        $this->assertSame($admin->id, session('impersonator_id'));
        $this->assertSame('Admin Person', session('impersonator_name'));
    }

    public function test_admin_cannot_impersonate_admin_user(): void
    {
        $admin = User::factory()->admin()->create();
        $otherAdmin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('admin.users.impersonate', $otherAdmin))
            ->assertRedirect(route('admin.users.index'));

        $this->assertAuthenticatedAs($admin);
        $this->assertNull(session('impersonator_id'));
    }

    public function test_impersonated_user_can_leave_and_restore_admin(): void
    {
        $admin = User::factory()->admin()->create(['name' => 'Admin Person']);
        $target = User::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.users.impersonate', $target));

        $this->assertAuthenticatedAs($target);

        $this->actingAs($target)
            ->post(route('impersonate.leave'))
            ->assertRedirect(route('admin.users.index'));

        $this->assertAuthenticatedAs($admin);
        $this->assertNull(session('impersonator_id'));
    }

    public function test_non_admin_cannot_start_impersonation(): void
    {
        $user = User::factory()->create();
        $target = User::factory()->create();

        $this->actingAs($user)
            ->post(route('admin.users.impersonate', $target))
            ->assertRedirect(route('overview.index'));

        $this->assertAuthenticatedAs($user);
        $this->assertNull(session('impersonator_id'));
    }
}
