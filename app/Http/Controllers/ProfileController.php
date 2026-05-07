<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Models\User;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();

        $user->fill($request->safe()->only(['name', 'email']));

        if ($request->boolean('remove_avatar')) {
            $this->deleteManagedPublicAvatar($user);
            $user->avatar = null;
        }

        if ($request->hasFile('avatar')) {
            $this->deleteManagedPublicAvatar($user);
            $path = $request->file('avatar')->store('avatars', 'public');
            // Root-relative URL so the image always loads on the current host (e.g. 127.0.0.1 vs localhost).
            $user->avatar = '/storage/'.$path;
        }

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        return Redirect::route('profile.edit');
    }

    /** Remove a previously uploaded app avatar (under `storage/app/public/avatars`). */
    private function deleteManagedPublicAvatar(User $user): void
    {
        $url = $user->getRawOriginal('avatar');
        if (! is_string($url) || $url === '') {
            return;
        }

        $path = parse_url($url, PHP_URL_PATH);
        if (! is_string($path) || ! str_contains($path, '/storage/avatars/')) {
            return;
        }

        $relative = ltrim((string) preg_replace('#^/storage/#', '', $path), '/');
        if ($relative !== '' && str_starts_with($relative, 'avatars/')) {
            Storage::disk('public')->delete($relative);
        }
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
