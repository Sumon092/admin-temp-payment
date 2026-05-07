<?php

namespace Tests\Feature;

use App\Models\AppBranding;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminBrandingTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_update_branding_app_name(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('admin.credentials.branding.update'), [
                'app_name' => 'Shipped Console',
            ])
            ->assertRedirect(route('admin.credentials.index'));

        $this->assertSame('Shipped Console', AppBranding::current()->app_name);
    }

    public function test_admin_can_upload_logo_and_it_is_stored(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();
        $file = UploadedFile::fake()->image('logo.png', 120, 40);

        $this->actingAs($admin)
            ->post(route('admin.credentials.branding.update'), [
                'app_name' => 'With Logo',
                'logo' => $file,
            ])
            ->assertRedirect(route('admin.credentials.index'));

        $path = AppBranding::current()->logo_path;
        $this->assertNotNull($path);
        Storage::disk('public')->assertExists($path);
    }

    public function test_non_admin_cannot_update_branding(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('admin.credentials.branding.update'), [
                'app_name' => 'Hacked',
            ])
            ->assertRedirect(route('overview.index'));

        $this->assertNotSame('Hacked', AppBranding::current()->app_name);
    }

    public function test_inertia_share_includes_branding_from_database(): void
    {
        $admin = User::factory()->admin()->create();
        AppBranding::current()->update(['app_name' => 'DB Brand']);

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertInertia(fn ($page) => $page
                ->has('branding', fn ($b) => $b
                    ->where('app_name', 'DB Brand')
                    ->etc()));
    }
}
