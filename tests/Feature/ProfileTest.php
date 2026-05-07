<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_page_is_displayed(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->get('/admin/profile');

        $response->assertOk();
    }

    public function test_legacy_profile_url_redirects_to_admin_profile(): void
    {
        $user = User::factory()->create();

        $this
            ->actingAs($user)
            ->get('/profile')
            ->assertRedirect('/admin/profile');
    }

    public function test_profile_information_can_be_updated(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch('/admin/profile', [
                'name' => 'Test User',
                'email' => 'test@example.com',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/admin/profile');

        $user->refresh();

        $this->assertSame('Test User', $user->name);
        $this->assertSame('test@example.com', $user->email);
        $this->assertNull($user->email_verified_at);
    }

    public function test_email_verification_status_is_unchanged_when_the_email_address_is_unchanged(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch('/admin/profile', [
                'name' => 'Test User',
                'email' => $user->email,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/admin/profile');

        $this->assertNotNull($user->refresh()->email_verified_at);
    }

    public function test_user_can_delete_their_account(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->delete('/admin/profile', [
                'password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/');

        $this->assertGuest();
        $this->assertNull($user->fresh());
    }

    public function test_correct_password_must_be_provided_to_delete_account(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->from('/admin/profile')
            ->delete('/admin/profile', [
                'password' => 'wrong-password',
            ]);

        $response
            ->assertSessionHasErrors('password')
            ->assertRedirect('/admin/profile');

        $this->assertNotNull($user->fresh());
    }

    public function test_profile_avatar_can_be_uploaded_and_stored(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['avatar' => null]);
        $file = UploadedFile::fake()->image('avatar.jpg', 80, 80);

        $this
            ->actingAs($user)
            ->patch('/admin/profile', [
                'name' => $user->name,
                'email' => $user->email,
                'avatar' => $file,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/admin/profile');

        $user->refresh();
        $this->assertNotNull($user->avatar);
        $this->assertStringContainsString('/storage/avatars/', $user->avatar);
        $path = parse_url($user->avatar, PHP_URL_PATH);
        $this->assertIsString($path);
        $relative = ltrim((string) preg_replace('#^/storage/#', '', $path), '/');
        Storage::disk('public')->assertExists($relative);
    }

    public function test_profile_avatar_can_be_removed(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['avatar' => null]);
        $file = UploadedFile::fake()->image('photo.png', 40, 40);

        $this->actingAs($user)->patch('/admin/profile', [
            'name' => $user->name,
            'email' => $user->email,
            'avatar' => $file,
        ]);

        $avatarPath = parse_url($user->fresh()->avatar, PHP_URL_PATH);
        $this->assertIsString($avatarPath);
        $storedRelative = ltrim((string) preg_replace('#^/storage/#', '', $avatarPath), '/');

        $this
            ->actingAs($user)
            ->patch('/admin/profile', [
                'name' => $user->name,
                'email' => $user->email,
                'remove_avatar' => true,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/admin/profile');

        $user->refresh();
        $this->assertNull($user->avatar);
        Storage::disk('public')->assertMissing($storedRelative);
    }
}
