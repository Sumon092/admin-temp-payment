<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\AdminDemoRepository;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * User workspace billing UI (FollowMate-shaped routes, demo payloads).
 */
class WorkspaceController extends Controller
{
    public function billingHistory(Request $request): Response
    {
        $payments = AdminDemoRepository::billingPayments();
        $invoices = AdminDemoRepository::billingCustomerInvoices();

        $paymentsPaginated = AdminDemoRepository::paginate(
            $payments,
            $request,
            'billing-history.index',
            8,
            [8, 12, 25, 50],
            'payments_page',
        );

        $invoicesPaginated = AdminDemoRepository::paginate(
            $invoices,
            $request,
            'billing-history.index',
            8,
            [8, 12, 25, 50],
            'invoices_page',
        );

        return Inertia::render('Workspace/BillingHistory', [
            'billingHistory' => [
                'summary' => [
                    'paymentsCount' => count($payments),
                    'invoicesCount' => count($invoices),
                    'paidTotal' => '$4,182.00',
                    'latestPaidAt' => now()->subDay()->toFormattedDateString(),
                ],
                'payments' => $paymentsPaginated,
                'invoices' => $invoicesPaginated,
            ],
        ]);
    }

    public function pricingPlans(): Response
    {
        return Inertia::render('Workspace/PricingPlans', AdminDemoRepository::workspacePricingPlans());
    }

    public function subscription(Request $request): Response
    {
        $center = AdminDemoRepository::subscriptionCenter();
        $history = AdminDemoRepository::paginate(
            AdminDemoRepository::subscriptionHistory(),
            $request,
            'subscription.index',
            8,
            [8, 12, 25, 50],
        );

        return Inertia::render('Workspace/Subscription', [
            'subscriptionCenter' => array_merge($center, [
                'history' => $history,
            ]),
        ]);
    }

    /**
     * Developer API hub (UI only — token and request list are client-side demo state).
     */
    public function api(Request $request): Response
    {
        $tab = $request->query('tab', 'api');
        if (! in_array($tab, ['api', 'request-list'], true)) {
            $tab = 'api';
        }

        return Inertia::render('Workspace/Api', [
            'activeTab' => $tab,
            'appUrl' => rtrim((string) config('app.url'), '/'),
        ]);
    }

    public function apiDocumentation(): Response
    {
        return Inertia::render('Workspace/ApiDocumentation', [
            'appUrl' => rtrim((string) config('app.url'), '/'),
        ]);
    }
}
