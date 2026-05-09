<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\ServiceProvider;

class StripeLriServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singletonIf(
            \App\Contracts\CreditLedger::class,
            function (): \App\Contracts\CreditLedger {
                if (config('stripe-lri.credit_based')) {
                    return new \App\Services\Billing\DatabaseCreditLedger;
                }

                return new \App\Services\Billing\NullCreditLedger;
            }
        );
    }

    public function boot(): void
    {
        if (file_exists(base_path('routes/stripe-lri.php'))) {
            $this->loadRoutesFrom(base_path('routes/stripe-lri.php'));
        }

        $this->registerScheduledTasks();

        if ($this->app->runningInConsole() && config('stripe-lri.credit_based')) {
            $this->commands([
                \App\Console\Commands\StripeLriCreditsProcessHistory::class,
                \App\Console\Commands\StripeLriCreditsAddMonthlyForYearly::class,
            ]);
        }
    }

    protected function registerScheduledTasks(): void
    {
        $this->callAfterResolving(Schedule::class, function (Schedule $schedule): void {
            if (! config('stripe-lri.credit_based')) {
                return;
            }

            if (! config('stripe-lri.schedule.enabled', false)) {
                return;
            }

            if (config('stripe-lri.schedule.process_history_hourly', true)) {
                $schedule->command('stripe-lri:credits:process-history')
                    ->hourly()
                    ->withoutOverlapping()
                    ->runInBackground();
            }

            if (config('stripe-lri.schedule.monthly_credits_daily', true)) {
                $schedule->command('stripe-lri:credits:add-monthly-for-yearly')
                    ->daily()
                    ->withoutOverlapping()
                    ->runInBackground();
            }
        });
    }
}
