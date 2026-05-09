<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Contracts\CreditLedger;
use Illuminate\Console\Command;
use Symfony\Component\Console\Attribute\AsCommand;

#[AsCommand(name: 'stripe-lri:credits:process-history')]
final class StripeLriCreditsProcessHistory extends Command
{
    protected $signature = 'stripe-lri:credits:process-history';

    protected $description = 'Archive credit rows / expire handling. Bind CreditLedger in a service provider.';

    public function handle(CreditLedger $ledger): int
    {
        $this->info('Stripe-LRI: processing credits history...');
        $ledger->processCreditsHistory();
        $this->info('Done.');

        return self::SUCCESS;
    }
}
