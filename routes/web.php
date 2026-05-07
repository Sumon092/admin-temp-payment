<?php

use App\Http\Controllers\Admin\AdminSectionController;
use App\Http\Controllers\Admin\AppearanceController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\PreferencesController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\ImpersonationController;
use App\Http\Controllers\OverviewController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\WorkspaceController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->get('/', [AuthenticatedSessionController::class, 'create']);

Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::post('/impersonate/leave', [ImpersonationController::class, 'leave'])->name('impersonate.leave');

    Route::get('/overview', [OverviewController::class, 'index'])->name('overview.index');
    /** Billing workspace routes: StripeLri\StripeLriServiceProvider (STRIPE_LRI_REGISTER_ROUTES). */
    Route::get('/api', [WorkspaceController::class, 'api'])->name('api.index');
    Route::get('/api/documentation', [WorkspaceController::class, 'apiDocumentation'])->name('api.documentation');
});

Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    /** Users, packages, coupons, billing ledger: StripeLri\StripeLriServiceProvider when STRIPE_LRI_REGISTER_ROUTES=true. */
    Route::get('/account-logs', [AdminSectionController::class, 'accountLogs'])->name('account-logs.index');
    Route::get('/credentials', [AdminSectionController::class, 'credentials'])->name('credentials.index');
    // POST (not PATCH): multipart + PATCH often drops non-file fields on php artisan serve / some stacks.
    Route::post('/credentials/branding', [AdminSectionController::class, 'updateBranding'])->name('credentials.branding.update');
});

Route::middleware(['auth', 'verified'])->prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/settings/appearance', [AppearanceController::class, 'edit'])->name('settings.appearance');
    Route::get('/settings/preferences', [PreferencesController::class, 'edit'])->name('settings.preferences');
    Route::patch('/settings/preferences', [PreferencesController::class, 'update'])->name('settings.preferences.update');
});

Route::get('/dashboard', function (Request $request) {
    $user = $request->user();
    if ($user !== null && $user->isAdmin()) {
        return redirect()->route('admin.dashboard');
    }

    return redirect()->route('overview.index');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware(['auth', 'verified'])->prefix('admin')->group(function (): void {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

/** Legacy URL from Breeze — keep bookmarks working */
Route::middleware(['auth', 'verified'])->get('/profile', function () {
    return redirect()->route('profile.edit', [], 301);
});

require __DIR__.'/auth.php';
