<?php

declare(strict_types=1);

/**
 * Stripe-LRI billing routes (standalone). No vendor Stripe-LRI classes required.
 */
use App\Http\Controllers\Admin\BillingCouponsController;
use App\Http\Controllers\Admin\BillingLedgerController;
use App\Http\Controllers\Admin\BillingPackagesController;
use App\Http\Controllers\Admin\BillingUsersController;
use App\Http\Controllers\Webhooks\StripeWebhookController;
use App\Http\Controllers\Webhooks\StripeWebhookInfoController;
use App\Http\Controllers\Workspace\WorkspaceBillingController;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Support\Facades\Route;

if (config('stripe-lri.register_webhook', true)) {
    Route::middleware('web')->group(function (): void {
        Route::get('/stripe/webhook', [StripeWebhookInfoController::class, '__invoke'])
            ->name('stripe.webhook.info');
        Route::post('/stripe/webhook', [StripeWebhookController::class, 'handle'])
            ->name('stripe.webhook')
            ->withoutMiddleware([PreventRequestForgery::class]);
    });
}

if (config('stripe-lri.register_routes', false)) {
    $workspaceMw = config('stripe-lri.middleware.workspace', ['web', 'auth', 'verified']);
    $adminMw = config('stripe-lri.middleware.admin', ['web', 'auth', 'verified', 'admin']);

    Route::middleware($workspaceMw)->group(function (): void {
        Route::get('/billing-history', [WorkspaceBillingController::class, 'billingHistory'])
            ->name('billing-history.index');
        Route::get('/dashboard/pricing-plans', [WorkspaceBillingController::class, 'pricingPlans'])
            ->name('pricing-plans.index');
        Route::get('/subscription', [WorkspaceBillingController::class, 'subscription'])
            ->name('subscription.index');
        Route::post('/checkout', [WorkspaceBillingController::class, 'checkout'])
            ->name('checkout.create');
    });

    Route::middleware($adminMw)->prefix('admin')->name('admin.')->group(function (): void {
        Route::get('/users', [BillingUsersController::class, 'index'])->name('users.index');
        Route::get('/users/{user}', [BillingUsersController::class, 'show'])
            ->whereNumber('user')->name('users.show');
        Route::get('/users/{user}/edit', [BillingUsersController::class, 'edit'])
            ->whereNumber('user')->name('users.edit');
        Route::patch('/users/{user}', [BillingUsersController::class, 'update'])
            ->whereNumber('user')->name('users.update');
        Route::post('/users/{user}/credits', [BillingUsersController::class, 'adjustCredits'])
            ->whereNumber('user')->name('users.credits.adjust');
        Route::post('/users/{user}/impersonate', [BillingUsersController::class, 'impersonate'])
            ->whereNumber('user')->name('users.impersonate');
        Route::delete('/users/{user}', [BillingUsersController::class, 'destroy'])
            ->whereNumber('user')->name('users.destroy');

        Route::get('/packages', [BillingPackagesController::class, 'index'])->name('packages.index');
        Route::get('/packages/create', [BillingPackagesController::class, 'create'])->name('packages.create');
        Route::post('/packages', [BillingPackagesController::class, 'store'])->name('packages.store');
        Route::get('/packages/{package}/edit', [BillingPackagesController::class, 'edit'])
            ->whereNumber('package')->name('packages.edit');
        Route::put('/packages/{package}', [BillingPackagesController::class, 'update'])
            ->whereNumber('package')->name('packages.update');
        Route::delete('/packages/{package}', [BillingPackagesController::class, 'destroy'])
            ->whereNumber('package')->name('packages.destroy');

        Route::get('/coupons', [BillingCouponsController::class, 'index'])->name('coupons.index');
        Route::get('/coupons/create', [BillingCouponsController::class, 'create'])->name('coupons.create');
        Route::post('/coupons', [BillingCouponsController::class, 'store'])->name('coupons.store');
        Route::get('/coupons/{coupon}/edit', [BillingCouponsController::class, 'edit'])
            ->whereNumber('coupon')->name('coupons.edit');
        Route::put('/coupons/{coupon}', [BillingCouponsController::class, 'update'])
            ->whereNumber('coupon')->name('coupons.update');
        Route::delete('/coupons/{coupon}', [BillingCouponsController::class, 'destroy'])
            ->whereNumber('coupon')->name('coupons.destroy');

        Route::get('/transactions', [BillingLedgerController::class, 'transactions'])->name('transactions.index');
        Route::get('/invoices', [BillingLedgerController::class, 'invoices'])->name('invoices.index');
        Route::get('/premium-customers', [BillingLedgerController::class, 'premiumCustomers'])->name('premium-customers.index');
        Route::get('/premium-customers/revenue-month', [BillingLedgerController::class, 'premiumRevenueMonth'])
            ->name('premium-customers.revenue-month');
    });
}
