<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminBrandingUpdateRequest;
use App\Models\AccountDeletionLog;
use App\Models\AppBranding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

/**
 * UI-only admin sections with demo payloads (FollowMate-shaped).
 */
class AdminSectionController extends Controller
{
    public function accountLogs(Request $request): Response
    {
        $perPage = (int) $request->query('per_page', 10);
        if (! in_array($perPage, [10, 12, 25, 50], true)) {
            $perPage = 10;
        }

        $paginator = AccountDeletionLog::query()
            ->orderByDesc('created_at')
            ->paginate($perPage)
            ->withQueryString();

        $paginator->setCollection(
            $paginator->getCollection()->map(fn (AccountDeletionLog $log): array => [
                'created_at'      => $log->created_at?->toIso8601String() ?? '',
                'name'            => (string) $log->name,
                'email'           => (string) $log->email,
                'removal_type'    => (string) $log->removal_type,
                'admin_name'      => (string) ($log->admin_name ?? '—'),
                'subject_user_id' => $log->subject_user_id,
            ]),
        );

        $stats = [
            'total'     => AccountDeletionLog::count(),
            'soft'      => AccountDeletionLog::where('removal_type', 'soft')->count(),
            'permanent' => AccountDeletionLog::where('removal_type', 'permanent')->count(),
        ];

        // 7-day activity trend
        $activityTrend = [];
        for ($i = 6; $i >= 0; $i--) {
            $day              = Carbon::now()->subDays($i);
            $activityTrend[]  = [
                'k' => $day->format('D'),
                'v' => AccountDeletionLog::whereDate('created_at', $day->toDateString())->count(),
            ];
        }

        return Inertia::render('Admin/AccountLogs', [
            'logs'          => $paginator,
            'stats'         => $stats,
            'activityTrend' => $activityTrend,
        ]);
    }

    public function transactions(Request $request): Response
    {
        $rows = AdminDemoRepository::transactions();
        $paginated = AdminDemoRepository::paginate($rows, $request, 'admin.transactions.index', 10, [10, 12, 25, 50]);
        $successful = collect($rows)->where('statusVariant', 'success')->count();

        return Inertia::render('Admin/Transactions', [
            'transactions' => $paginated,
            'stats' => [
                'total' => count($rows),
                'successful' => $successful,
                'totalReceived' => '$12,450.00',
            ],
        ]);
    }

    public function invoices(Request $request): Response
    {
        $rows = AdminDemoRepository::invoices();
        $paginated = AdminDemoRepository::paginate($rows, $request, 'admin.invoices.index', 10, [10, 12, 25, 50]);
        $paid = collect($rows)->where('statusVariant', 'success')->count();

        return Inertia::render('Admin/Invoices', [
            'invoices' => $paginated,
            'stats' => [
                'total' => count($rows),
                'paid' => $paid,
                'totalPaid' => '$8,910.00',
            ],
        ]);
    }

    public function premiumCustomers(Request $request): Response
    {
        $q = (string) $request->query('q', '');
        $plan = (string) $request->query('plan', 'all');
        $subStatus = (string) $request->query('sub_status', 'all');
        $billingRaw = (string) $request->query('billing', 'all');
        $billing = in_array($billingRaw, ['all', 'monthly', 'yearly', 'lifetime'], true) ? $billingRaw : 'all';

        $rows = collect(AdminDemoRepository::premiumInvoices())->filter(function (array $row) use ($q, $plan, $subStatus, $billing): bool {
            if ($billing !== 'all' && ($row['planBilling'] ?? '') !== $billing) {
                return false;
            }
            if ($plan !== 'all' && ($row['product'] ?? '') !== $plan) {
                return false;
            }
            if ($subStatus === 'active' && ($row['subscriptionStatus'] ?? '') !== 'Active') {
                return false;
            }
            if ($subStatus === 'canceled' && ($row['subscriptionStatus'] ?? '') === 'Active') {
                return false;
            }
            if ($q === '') {
                return true;
            }
            $needle = mb_strtolower($q);
            $hay = mb_strtolower(
                ($row['customerName'] ?? '').' '.($row['customerEmail'] ?? '').' '.($row['customerHandle'] ?? '')
            );

            return str_contains($hay, $needle);
        })->values()->all();

        $invoices = AdminDemoRepository::paginate($rows, $request, 'admin.premium-customers.index', 10, [10, 12, 25, 50]);

        $allProducts = collect(AdminDemoRepository::premiumInvoices())->pluck('product')->unique()->values()->all();

        return Inertia::render('Admin/PremiumCustomers', [
            'invoices' => $invoices,
            'filters' => [
                'q' => $q,
                'plan' => $plan,
                'sub_status' => $subStatus,
                'billing' => $billing,
            ],
            'filterOptions' => [
                'plans' => array_merge(
                    [['value' => 'all', 'label' => 'All products']],
                    array_map(fn (string $p): array => ['value' => $p, 'label' => $p], $allProducts)
                ),
                'statuses' => [
                    ['value' => 'all', 'label' => 'All subscriptions'],
                    ['value' => 'active', 'label' => 'Active'],
                    ['value' => 'canceled', 'label' => 'Canceled'],
                ],
            ],
            'stats' => [
                'total' => count(AdminDemoRepository::premiumInvoices()),
                'active' => collect(AdminDemoRepository::premiumInvoices())->where('subscriptionStatus', 'Active')->count(),
                'paidTotal' => '$24,000.00',
                'monthlyRenewalsThisMonth' => '42',
                'yearlyRenewalsThisMonth' => '18',
                'lifetimeRenewalsThisMonth' => '3',
            ],
        ]);
    }

    public function credentials(): Response
    {
        $base = config('app.url') ?: url('/');
        $suggestedGoogleRedirectUri = rtrim($base, '/').'/auth/google/callback';

        $payload = AdminDemoRepository::adminCredentialsForm($suggestedGoogleRedirectUri);
        $payload['credentialForm']['branding'] = AppBranding::current()->toSharedArray();

        return Inertia::render('Admin/Credentials', $payload);
    }

    public function updateBranding(AdminBrandingUpdateRequest $request): RedirectResponse
    {
        $branding = AppBranding::current();
        $validated = $request->validated();

        if ($request->hasFile('logo')) {
            if ($branding->logo_path) {
                Storage::disk('public')->delete($branding->logo_path);
            }
            $branding->logo_path = $request->file('logo')->store('branding', 'public');
        } elseif ($request->boolean('remove_logo')) {
            if ($branding->logo_path) {
                Storage::disk('public')->delete($branding->logo_path);
            }
            $branding->logo_path = null;
        }

        if ($request->hasFile('favicon')) {
            if ($branding->favicon_path) {
                Storage::disk('public')->delete($branding->favicon_path);
            }
            $branding->favicon_path = $request->file('favicon')->store('branding', 'public');
        } elseif ($request->boolean('remove_favicon')) {
            if ($branding->favicon_path) {
                Storage::disk('public')->delete($branding->favicon_path);
            }
            $branding->favicon_path = null;
        }

        $branding->app_name = $validated['app_name'];
        $branding->save();

        return redirect()
            ->route('admin.credentials.index')
            ->with('success', 'Branding saved.');
    }
}
