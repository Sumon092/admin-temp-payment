<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class GoogleAuthController extends Controller
{
    public function redirect(): RedirectResponse|Response
    {
        if (! $this->googleConfigured()) {
            abort(503, 'Google login is not configured.');
        }

        return Socialite::driver('google')
            ->scopes(['openid', 'profile', 'email'])
            ->redirect();
    }

    public function callback(): RedirectResponse
    {
        if (! $this->googleConfigured()) {
            abort(503, 'Google login is not configured.');
        }

        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (InvalidStateException $e) {
            report($e);

            return redirect()
                ->route('login')
                ->with('error', 'Google sign-in session expired. Please try again.');
        } catch (Throwable $e) {
            report($e);

            return redirect()
                ->route('login')
                ->with('error', 'Google sign-in failed. Please try again or use email and password.');
        }

        $email = $googleUser->getEmail();
        if (! is_string($email) || $email === '') {
            return redirect()
                ->route('login')
                ->with('error', 'Google did not share an email address for this account.');
        }

        $user = User::query()->where('google_id', $googleUser->getId())->first();

        if (! $user) {
            $user = User::query()->where('email', $email)->first();
            if ($user) {
                $user->forceFill([
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                ])->save();
            } else {
                $user = User::query()->create([
                    'name' => $googleUser->getName() ?: ($googleUser->getNickname() ?: 'User'),
                    'email' => $email,
                    'role' => 'user',
                    'password' => bcrypt(Str::random(32)),
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                    'email_verified_at' => now(),
                ]);
            }
        }

        Auth::login($user, true);

        return redirect()->intended($user->homeUrl());
    }

    private function googleConfigured(): bool
    {
        $c = config('services.google');
        if (! is_array($c)) {
            return false;
        }

        $id = trim((string) ($c['client_id'] ?? ''));
        $secret = trim((string) ($c['client_secret'] ?? ''));
        $redirect = trim((string) ($c['redirect'] ?? ''));

        return $id !== '' && $secret !== '' && $redirect !== '';
    }
}
