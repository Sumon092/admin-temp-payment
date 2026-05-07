import { adminDashboardMetricTileClass, adminStatAccentIconWrap } from '@/components/admin/AdminPageSection';
import { AdminMetricsRow, AdminPageShell, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { AdminMiniBarChart, AdminSparkArea } from '@/components/admin/admin-charts';
import { AdminTablePagination } from '@/components/admin/AdminTablePagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ReusableTable, type TableColumn } from '@/components/ui/ReusableTable';
import type { LaravelPaginator, PageProps } from '@/types';
import type {
    PremiumFilterOption,
    PremiumInvoiceRow,
    PremiumPlanBilling,
    TransactionStatusVariant,
} from '@/types/admin';
import { router } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    Activity,
    BarChart3,
    CalendarClock,
    CalendarDays,
    CalendarRange,
    Crown,
    LineChart,
    Search,
    Sparkles,
    Users,
    Wallet,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

type PremiumBillingTab = 'all' | PremiumPlanBilling;

const PREMIUM_BILLING_TABS: { value: PremiumBillingTab; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
    { value: 'lifetime', label: 'Lifetime' },
];

interface PremiumCustomersPageProps extends PageProps {
    invoices: LaravelPaginator<PremiumInvoiceRow>;
    filters: {
        q: string;
        plan: string;
        sub_status: string;
        billing: PremiumBillingTab;
    };
    filterOptions: {
        plans: PremiumFilterOption[];
        statuses: PremiumFilterOption[];
    };
    stats: {
        total: number;
        active: number;
        paidTotal: string;
        monthlyRenewalsThisMonth: string;
        yearlyRenewalsThisMonth: string;
        lifetimeRenewalsThisMonth: string;
    };
}

function StatusPill({ status, variant }: { status: string; variant: TransactionStatusVariant }) {
    const styles: Record<TransactionStatusVariant, string> = {
        success:
            'bg-(--dashboard-success)/12 text-(--dashboard-success) ring-1 ring-(--dashboard-success)/30',
        warning:
            'bg-(--dashboard-warning)/12 text-(--dashboard-warning) ring-1 ring-(--dashboard-warning)/30',
        neutral: 'bg-(--dashboard-muted)/15 text-(--dashboard-muted) ring-1 ring-(--dashboard-border)',
        danger: 'bg-(--dashboard-danger)/12 text-(--dashboard-danger) ring-1 ring-(--dashboard-danger)/30',
    };

    const v = styles[variant] ? variant : 'neutral';

    return (
        <span
            className={cn(
                'inline-flex max-w-full items-center rounded-md px-2 py-0.5 text-(length:--dashboard-font-small) font-semibold leading-snug',
                styles[v],
            )}
        >
            {status}
        </span>
    );
}

const mrrDemo = [
    { k: 'Jan', v: 8 },
    { k: 'Feb', v: 10 },
    { k: 'Mar', v: 12 },
    { k: 'Apr', v: 14 },
];

type PayBadgeTone = 'primary' | 'success' | 'info' | 'warning' | 'muted';

const payBadgeToneClass: Record<PayBadgeTone, string> = {
    primary:
        'bg-(--dashboard-primary)/12 text-(--dashboard-primary) ring-1 ring-(--dashboard-primary)/28',
    success:
        'bg-(--dashboard-success)/12 text-(--dashboard-success) ring-1 ring-(--dashboard-success)/30',
    info: 'bg-(--dashboard-info)/12 text-(--dashboard-info) ring-1 ring-(--dashboard-info)/30',
    warning:
        'bg-(--dashboard-warning)/12 text-(--dashboard-warning) ring-1 ring-(--dashboard-warning)/30',
    muted: 'bg-(--dashboard-muted)/12 text-(--dashboard-muted) ring-1 ring-(--dashboard-border)',
};

function PayDataBadge({
    children,
    tone = 'muted',
    title,
}: {
    children: ReactNode;
    tone?: PayBadgeTone;
    /** Clarifies shortened badge copy (tooltip + screen readers). */
    title?: string;
}) {
    return (
        <span
            title={title}
            className={cn(
                'inline-flex max-w-max shrink-0 items-center justify-center gap-0.5 whitespace-nowrap rounded-full px-2 py-0.5 text-(length:--dashboard-font-label) font-semibold leading-tight tabular-nums',
                payBadgeToneClass[tone],
            )}
        >
            {children}
        </span>
    );
}

const payTileValueClass =
    'text-[clamp(1.2rem,2.5vw,1.65rem)] font-bold tabular-nums leading-tight tracking-tight text-(--dashboard-text)';

/** MTD card: scope note under the main total (replaces locale + clock). */
const PAY_MTD_SCOPE_CAPTION = 'Till Now';

interface PremiumPayPeriodData {
    prevLabel: string;
    currLabel: string;
    nextLabel: string;
    fullMonth: { paidTotal: string; subscription: string; oneTime: string };
    mtd: { paidTotal: string; subscription: string; oneTime: string };
    expected: { paidTotal: string; active: number; renewingNext: number };
}

/** Badges stay one line; row wraps only when the pair does not fit. */
const payBadgeRowClass = 'mt-auto flex min-w-0 flex-wrap content-end gap-1.5';

function PremiumPayPeriodTiles({ data }: { data: PremiumPayPeriodData }) {
    const baseDelay = 5 * 0.02;

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: baseDelay + 0 * 0.02, duration: 0.18 }}
                className={cn(adminDashboardMetricTileClass, 'min-h-0 flex-1')}
            >
                <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 text-(length:--dashboard-font-small) font-medium leading-snug text-(--dashboard-muted)">
                            {data.prevLabel} · Full month
                        </p>
                        <span
                            className={cn(
                                'flex size-8 shrink-0 items-center justify-center rounded-(--dashboard-radius-sm)',
                                adminStatAccentIconWrap.primary,
                            )}
                            aria-hidden
                        >
                            <CalendarDays className="size-3.5" strokeWidth={2} />
                        </span>
                    </div>
                    <div>
                        <p className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted)">
                            Paid total
                        </p>
                        <p className={payTileValueClass}>{data.fullMonth.paidTotal}</p>
                    </div>
                    <div className={payBadgeRowClass}>
                        <PayDataBadge tone="info" title={`Subscription ${data.fullMonth.subscription}`}>
                            Sub {data.fullMonth.subscription}
                        </PayDataBadge>
                        <PayDataBadge tone="warning" title={`One-time ${data.fullMonth.oneTime}`}>
                            One-time {data.fullMonth.oneTime}
                        </PayDataBadge>
                    </div>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: baseDelay + 1 * 0.02, duration: 0.18 }}
                className={cn(adminDashboardMetricTileClass, 'min-h-0 flex-1')}
            >
                <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 text-(length:--dashboard-font-small) font-medium leading-snug text-(--dashboard-muted)">
                            {data.currLabel} · Paid total (MTD)
                        </p>
                        <span
                            className={cn(
                                'flex size-8 shrink-0 items-center justify-center rounded-(--dashboard-radius-sm)',
                                adminStatAccentIconWrap.info,
                            )}
                            aria-hidden
                        >
                            <Wallet className="size-3.5" strokeWidth={2} />
                        </span>
                    </div>
                    <div className="min-w-0">
                        <p className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted)">
                            Paid total
                        </p>
                        <div className="mt-0.5 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                            <p className={cn(payTileValueClass, 'min-w-0')}>{data.mtd.paidTotal}</p>
                            <p className="min-w-0 flex-1 text-end text-(length:--dashboard-font-label) font-medium leading-snug text-(--dashboard-muted) text-balance">
                                {PAY_MTD_SCOPE_CAPTION}
                            </p>
                        </div>
                    </div>
                    <div className={payBadgeRowClass}>
                        <PayDataBadge tone="primary" title={`Subscription ${data.mtd.subscription}`}>
                            Sub {data.mtd.subscription}
                        </PayDataBadge>
                        <PayDataBadge tone="warning" title={`One-time ${data.mtd.oneTime}`}>
                            One-time {data.mtd.oneTime}
                        </PayDataBadge>
                    </div>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: baseDelay + 2 * 0.02, duration: 0.18 }}
                className={cn(adminDashboardMetricTileClass, 'min-h-0 flex-1')}
            >
                <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 text-(length:--dashboard-font-small) font-medium leading-snug text-(--dashboard-muted)">
                            {data.nextLabel} · Expected
                        </p>
                        <span
                            className={cn(
                                'flex size-8 shrink-0 items-center justify-center rounded-(--dashboard-radius-sm)',
                                adminStatAccentIconWrap.success,
                            )}
                            aria-hidden
                        >
                            <LineChart className="size-3.5" strokeWidth={2} />
                        </span>
                    </div>
                    <div>
                        <p className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted)">
                            Paid total
                        </p>
                        <p className={payTileValueClass}>{data.expected.paidTotal}</p>
                    </div>
                    <div className={payBadgeRowClass}>
                        <PayDataBadge tone="success" title="Active subscriptions">
                            Active {data.expected.active}
                        </PayDataBadge>
                        <PayDataBadge
                            tone="primary"
                            title={`Renewing next month: ${data.expected.renewingNext}`}
                        >
                            Renews {data.expected.renewingNext}
                        </PayDataBadge>
                    </div>
                </div>
            </motion.div>
        </>
    );
}

export default function PremiumCustomers({
    invoices,
    filters,
    filterOptions,
    stats,
}: PremiumCustomersPageProps) {
    const [q, setQ] = useState(filters.q);
    const [plan, setPlan] = useState(filters.plan);
    const [subStatus, setSubStatus] = useState(filters.sub_status);
    const [billing, setBilling] = useState<PremiumBillingTab>(filters.billing);
    const [reasonModal, setReasonModal] = useState<{ customer: string; text: string } | null>(null);

    const searchBoot = useRef(true);
    useEffect(() => {
        if (searchBoot.current) {
            searchBoot.current = false;
            return;
        }
        const id = window.setTimeout(() => {
            router.get(
                route('admin.premium-customers.index'),
                { q, plan, sub_status: subStatus, billing, page: 1 },
                { preserveState: true, replace: true },
            );
        }, 320);
        return () => window.clearTimeout(id);
    }, [q]);

    const facetBoot = useRef(true);
    useEffect(() => {
        if (facetBoot.current) {
            facetBoot.current = false;
            return;
        }
        router.get(
            route('admin.premium-customers.index'),
            { q, plan, sub_status: subStatus, billing, page: 1 },
            { preserveState: true, replace: true },
        );
    }, [plan, subStatus, billing]);

    useEffect(() => {
        setQ(filters.q);
        setPlan(filters.plan);
        setSubStatus(filters.sub_status);
        setBilling(filters.billing);
    }, [filters.q, filters.plan, filters.sub_status, filters.billing]);

    const planBars = useMemo(() => {
        const map = new Map<string, number>();
        for (const row of invoices.data) {
            map.set(row.product, (map.get(row.product) ?? 0) + 1);
        }
        return [...map.entries()].map(([name, value]) => ({ name, value }));
    }, [invoices.data]);

    const payPeriodData = useMemo((): PremiumPayPeriodData => {
        const now = new Date();
        const addMonths = (d: Date, delta: number): Date => {
            const x = new Date(d.getTime());
            x.setMonth(x.getMonth() + delta);
            return x;
        };
        const formatMonthUpper = (d: Date): string =>
            new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })
                .format(d)
                .replace('.', '')
                .toUpperCase();

        const prevLabel = formatMonthUpper(addMonths(now, -1));
        const currLabel = formatMonthUpper(now);
        const nextLabel = formatMonthUpper(addMonths(now, 1));
        const renewingNext = Math.max(0, stats.active - 1);

        return {
            prevLabel,
            currLabel,
            nextLabel,
            fullMonth: {
                paidTotal: '$1,059.68',
                subscription: '$518.38',
                oneTime: '$541.30',
            },
            mtd: {
                paidTotal: stats.paidTotal,
                subscription: stats.paidTotal,
                oneTime: '$0.00',
            },
            expected: {
                paidTotal: '$385.41',
                active: stats.active,
                renewingNext,
            },
        };
    }, [stats.active, stats.paidTotal]);

    const columns: TableColumn<PremiumInvoiceRow>[] = useMemo(
        () => [
            {
                id: 'customer',
                header: 'Customer',
                sortable: true,
                sortValue: (r) => r.customerName,
                cell: (r) => (
                    <div className="max-w-[220px]">
                        <p className="font-semibold text-(--dashboard-text)">{r.customerName}</p>
                        <p className="text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                            {r.customerEmail}
                        </p>
                        {r.customerHandle ? (
                            <p className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-primary)">
                                @{r.customerHandle}
                            </p>
                        ) : null}
                    </div>
                ),
            },
            {
                id: 'product',
                header: 'Plan',
                sortable: true,
                sortValue: (r) => r.product,
                cell: (r) => (
                    <span className="font-medium text-(--dashboard-primary)">
                        {r.product ? r.product : 'Subscription'}
                    </span>
                ),
            },
            {
                id: 'sub',
                header: 'Subscription',
                sortable: true,
                sortValue: (r) => r.subscriptionStatus,
                cell: (r) => (
                    <StatusPill status={r.subscriptionStatus} variant={r.subscriptionStatusVariant} />
                ),
            },
            {
                id: 'renew',
                header: 'Renews / cancels',
                sortable: true,
                sortValue: (r) => r.subscriptionScheduleLine,
                cell: (r) => (
                    <div className="max-w-[260px]">
                        <p className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)">
                            {r.subscriptionScheduleLine}
                        </p>
                        {r.subscriptionScheduleSub ? (
                            <p className="mt-0.5 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                {r.subscriptionScheduleSub}
                            </p>
                        ) : null}
                    </div>
                ),
            },
           
            {
                id: 'subtotal',
                header: 'Plan price',
                sortable: true,
                sortValue: (r) => r.subtotal,
                cell: (r) => (
                    <span className="font-mono tabular-nums text-(--dashboard-text)">{r.subtotal}</span>
                ),
            },
            {
                id: 'discount',
                header: 'Discount',
                sortable: true,
                sortValue: (r) => r.discount,
                cell: (r) => (
                    <span className="font-mono tabular-nums text-(--dashboard-warning)">{r.discount}</span>
                ),
            },
            {
                id: 'paid',
                header: 'Paid',
                sortable: true,
                sortValue: (r) => r.paid,
                cell: (r) => (
                    <span className="font-mono tabular-nums text-(--dashboard-success)">{r.paid}</span>
                ),
            },
            {
                id: 'promo',
                header: 'Promo',
                sortable: true,
                sortValue: (r) => r.promoCode,
                cell: (r) => (
                    <span className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                        {r.promoCode}
                    </span>
                ),
            },
           
            {
                id: 'period',
                header: 'Period start',
                sortable: true,
                sortValue: (r) => r.period,
                cell: (r) => <span className="text-(length:--dashboard-font-small) text-(--dashboard-text)">{r.period}</span>,
            },
           
            {
                id: 'cancel',
                header: 'Cancel reason',
                sortable: false,
                cell: (r) =>
                    r.cancellationReason ? (
                        <button
                            type="button"
                            onClick={() =>
                                setReasonModal({
                                    customer: r.customerName,
                                    text: r.cancellationReason ?? '',
                                })
                            }
                            className="text-(length:--dashboard-font-small) font-semibold text-(--dashboard-primary) underline-offset-2 hover:underline"
                        >
                            View
                        </button>
                    ) : (
                        <span className="text-(--dashboard-muted)">—</span>
                    ),
            },
        ],
        [],
    );

    const billingTabClass = (tab: PremiumBillingTab) =>
        cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:gap-2 sm:px-3 sm:text-sm',
            billing === tab
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-(--dashboard-muted) hover:bg-(--dashboard-primary)/18 hover:text-(--dashboard-text)',
        );

    const filterSlot = (
        <div className="flex w-full flex-col gap-3 xl:flex-row xl:items-end xl:justify-between xl:gap-4">
            <div className="shrink-0">
                <span id="premium-customers-billing-label" className="mb-1 block text-xs font-medium text-(--dashboard-muted)">
                    Plan billing
                </span>
                <nav className="min-w-0" aria-labelledby="premium-customers-billing-label">
                    <div className="inline-flex w-fit max-w-full rounded-lg border border-(--dashboard-primary)/25 bg-(--dashboard-primary)/10 p-0.5">
                        {PREMIUM_BILLING_TABS.map(({ value, label }) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => setBilling(value)}
                                className={billingTabClass(value)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </nav>
            </div>
            <div className="flex min-w-0 flex-1 flex-col items-end gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-end">
                <div className="w-full min-w-0 max-w-60 shrink-0">
                    <label
                        htmlFor="premium-customers-search"
                        className="mb-1 block text-xs font-medium text-(--dashboard-muted)"
                    >
                        Search
                    </label>
                    <div className="relative">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-(--dashboard-muted)"
                            aria-hidden
                        />
                        <input
                            id="premium-customers-search"
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Name, email, or handle"
                            className="h-9 w-full rounded-lg border border-(--dashboard-border) bg-(--dashboard-surface) py-2 pr-3 pl-9 text-(length:--dashboard-font-small) outline-none focus-visible:border-(--dashboard-primary) focus-visible:ring-2 focus-visible:ring-(--dashboard-primary)/25"
                        />
                    </div>
                </div>
                <div className="min-w-40">
                    <span className="mb-1 block text-xs font-medium text-(--dashboard-muted)">Product</span>
                    <Select value={plan} onValueChange={(v) => v != null && setPlan(String(v))}>
                        <SelectTrigger className="h-9 w-full border-(--dashboard-border) bg-(--dashboard-surface)">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {filterOptions.plans.map((o) => (
                                <SelectItem key={o.value} value={o.value}>
                                    {o.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="min-w-40">
                    <span className="mb-1 block text-xs font-medium text-(--dashboard-muted)">Subscription</span>
                    <Select value={subStatus} onValueChange={(v) => v != null && setSubStatus(String(v))}>
                        <SelectTrigger className="h-9 w-full border-(--dashboard-border) bg-(--dashboard-surface)">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {filterOptions.statuses.map((o) => (
                                <SelectItem key={o.value} value={o.value}>
                                    {o.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </div>
    );

    const hasActiveFilters =
        q.trim() !== '' || plan !== 'all' || subStatus !== 'all' || billing !== 'all';

    return (
        <AdminPageShell title="Premium customers" breadcrumbs={adminBreadcrumbs('Premium customers')}>
            <Dialog open={reasonModal !== null} onOpenChange={(o) => !o && setReasonModal(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancellation reason</DialogTitle>
                        <DialogDescription>{reasonModal?.customer}</DialogDescription>
                    </DialogHeader>
                    <p className="text-(length:--dashboard-font-small) text-(--dashboard-text)">{reasonModal?.text}</p>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setReasonModal(null)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <AdminMetricsRow
                stats={[
                    {
                        label: 'Total',
                        value: String(stats.total),
                        hint: 'Prior quarter · demo',
                        icon: Users,
                        accent: 'primary',
                        trend: { direction: 'up', text: '2.84%' },
                    },
                    {
                        label: 'Active subs',
                        value: String(stats.active),
                        hint: 'Churn-adjusted · demo',
                        icon: Sparkles,
                        accent: 'success',
                        trend: { direction: 'up', text: '1.98%' },
                    },
                    {
                        label: 'Lifetime',
                        value: stats.lifetimeRenewalsThisMonth,
                        hint: 'Plan mix · demo',
                        icon: Crown,
                        accent: 'info',
                        trend: { direction: 'down', text: '2.11%' },
                    },
                    {
                        label: 'Monthly renewals',
                        value: stats.monthlyRenewalsThisMonth,
                        hint: 'MoM · demo',
                        icon: CalendarClock,
                        accent: 'warning',
                        trend: { direction: 'down', text: '0.36%' },
                    },
                    {
                        label: 'Yearly renewals',
                        value: stats.yearlyRenewalsThisMonth,
                        hint: 'YoY · demo',
                        icon: CalendarRange,
                        accent: 'danger',
                        trend: { direction: 'up', text: '3.05%' },
                    },
                ]}
                appendTiles={<PremiumPayPeriodTiles data={payPeriodData} />}
                insightItems={[
                    {
                        id: 'mrr',
                        label: 'MRR pulse',
                        icon: Activity,
                        accent: 'warning',
                        children: <AdminSparkArea data={mrrDemo} />,
                    },
                    {
                        id: 'products',
                        label: 'Products on page',
                        icon: BarChart3,
                        accent: 'danger',
                        children: (
                            <AdminMiniBarChart data={planBars.length ? planBars : [{ name: '—', value: 1 }]} />
                        ),
                    },
                ]}
            />
            <div className="flex flex-col gap-4">
                <ReusableTable
                    variant="finance"
                    columns={columns}
                    data={invoices.data}
                    searchable={false}
                    filterSlot={filterSlot}
                    searchPlaceholder="Search…"
                    emptyTitle={hasActiveFilters ? 'No matching premium customers' : 'No premium customers yet'}
                    emptyDescription={
                        hasActiveFilters
                            ? 'Try clearing filters or broadening your search.'
                            : 'Connect billing data to populate this view.'
                    }
                    getRowActions={(row) => {
                        if (row.userId == null) {
                            return [];
                        }
                        return [
                            {
                                label: 'Login as user',
                                onSelect: () =>
                                    alert(
                                        'Demo: impersonation is not wired in this template. Add an admin impersonation route and call it here.',
                                    ),
                            },
                        ];
                    }}
                />
                <AdminTablePagination paginated={invoices} pageParam="page" variant="ledger" />
            </div>
        </AdminPageShell>
    );
}
