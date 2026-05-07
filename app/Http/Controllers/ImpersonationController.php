<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ImpersonationController extends Controller
{
    public function leave(Request $request): RedirectResponse
    {
        $impersonatorId = $request->session()->get('impersonator_id');
        if ($impersonatorId === null) {
            return redirect()->route('overview.index');
        }

        $admin = User::query()->find((int) $impersonatorId);
        $request->session()->forget(['impersonator_id', 'impersonator_name']);

        if ($admin === null || ! $admin->isAdmin()) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')
                ->with('error', 'Your admin session could not be restored. Please sign in again.');
        }

        Auth::login($admin);
        $request->session()->regenerate();

        return redirect()
            ->route('admin.users.index')
            ->with('success', 'You are signed back in as '.$admin->name.'.');
    }
}
