<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Contracts\CreditLedger;
use Illuminate\Console\Command;
use Symfony\Component\Console\Attribute\AsCommand;

#[AsCommand(name: 'stripe-lri:credits:add-monthly-for-yearly')]
final class StripeLriCreditsAddMonthlyForYearly extends Command
{
    protected $signature = 'stripe-lri:credits:add-monthly-for-yearly';

    protected $description = 'Monthly credit reset for yearly and lifetime plans. Bind CreditLedger in a service provider.';

    public function handle(CreditLedger $ledger): int
    {
        $this->info('Stripe-LRI: monthly credit refill for yearly + lifetime (delegating to CreditLedger)...');

        $count = $ledger->addMonthlyCreditsForYearlyAndLifetime();
        $this->info("Processed {$count} credit row(s).");

        return self::SUCCESS;
    }
}
