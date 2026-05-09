import { AdminMetricsRow, AdminPageShell, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { AdminMiniDonut, AdminSparkArea } from '@/components/admin/admin-charts';
import { AdminTablePagination } from '@/components/admin/AdminTablePagination';
import { Button } from '@/components/ui/button';
import { ReusableTable, type TableColumn } from '@/components/ui/ReusableTable';
import type { InvoiceRow, TransactionStatusVariant } from '@/types/admin';
import type { LaravelPaginator, PageProps } from '@/types';
import { cn } from '@/lib/utils';
import { Activity, ArrowUpRight, BadgeCheck, CircleDollarSign, Download, FileText, PieChart } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import { useMemo } from 'react';

interface InvoicesPageProps extends PageProps {
    invoices: LaravelPaginator<InvoiceRow>;
    stats: {
        total: number;
        paid: number;
        totalPaid: string;
    };
    revenueChart?: { k: string; v: number }[];
}

function InvStatusPill({ status, variant }: { status: string; variant: TransactionStatusVariant }) {
    const styles: Record<TransactionStatusVariant, string> = {
        success:
            'bg-(--dashboard-success)/12 text-(--dashboard-success) ring-1 ring-(--dashboard-success)/30',
        warning:
            'bg-(--dashboard-warning)/12 text-(--dashboard-warning) ring-1 ring-(--dashboard-warning)/30',
        neutral: 'bg-(--dashboard-muted)/15 text-(--dashboard-muted) ring-1 ring-(--dashboard-border)',
        danger: 'bg-(--dashboard-danger)/12 text-(--dashboard-danger) ring-1 ring-(--dashboard-danger)/30',
    };

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md px-2 py-0.5 text-(length:--dashboard-font-small) font-semibold leading-none',
                styles[variant] ?? styles.neutral,
            )}
        >
            {status}
        </span>
    );
}

const cashDemo = [
    { k: 'Q1', v: 12 },
    { k: 'Q2', v: 18 },
    { k: 'Q3', v: 15 },
    { k: 'Q4', v: 22 },
];

export default function Invoices({ invoices, stats, revenueChart }: InvoicesPageProps) {
    const { creditBased = false } = usePage<InvoicesPageProps>().props;
    const chartData = revenueChart ?? cashDemo;

    const paidMix = useMemo(() => {
        const paid = invoices.data.filter((r) => r.statusVariant === 'success').length;
        return [
            { name: 'Paid', value: paid },
            { name: 'Open / other', value: Math.max(0, invoices.data.length - paid) },
        ];
    }, [invoices.data]);

    const columns: TableColumn<InvoiceRow>[] = useMemo(() => {
        const all: TableColumn<InvoiceRow>[] = [
            {
                id: 'num',
                header: 'Invoice',
                sortable: true,
                sortValue: (r) => r.number,
                cell: (r) => (
                    <span className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-text)">
                        {r.number}
                    </span>
                ),
            },
            {
                id: 'customer',
                header: 'Customer',
                sortable: true,
                sortValue: (r) => r.customerName,
                cell: (r) => (
                    <div className="max-w-[220px]">
                        <p className="font-semibold text-(--dashboard-text)">{r.customerName}</p>
                        <p className="text-(length:--dashboard-font-small) text-(--dashboard-muted)">{r.customerEmail}</p>
                    </div>
                ),
            },
            {
                id: 'product',
                header: 'Product',
                sortable: true,
                sortValue: (r) => r.planName,
                cell: (r) => (
                    <span className="font-medium text-(--dashboard-primary)">
                        {r.planName && r.planName !== '—' ? r.planName : 'Subscription'}
                    </span>
                ),
            },
            {
                id: 'planPrice',
                header: 'Plan price',
                sortable: true,
                sortValue: (r) => r.planPrice,
                cell: (r) => (
                    <span className="font-mono font-semibold tabular-nums text-(--dashboard-text)">{r.planPrice}</span>
                ),
            },
            {
                id: 'disc',
                header: 'Discount',
                sortable: true,
                sortValue: (r) => r.discount,
                cell: (r) => (
                    <span className="font-mono font-semibold tabular-nums text-(--dashboard-warning)">
                        {r.discount}
                    </span>
                ),
            },
            {
                id: 'paid',
                header: 'Paid',
                sortable: true,
                sortValue: (r) => r.amountPaid,
                cell: (r) => (
                    <span className="font-mono font-semibold tabular-nums text-(--dashboard-success)">
                        {r.amountPaid}
                    </span>
                ),
            },
            {
                id: 'promo',
                header: 'Promo',
                sortable: true,
                sortValue: (r) => r.promoCode ?? '',
                cell: (r) => (
                    <span className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                        {r.promoCode ?? '—'}
                    </span>
                ),
            },
            {
                id: 'status',
                header: 'Status',
                sortable: true,
                sortValue: (r) => r.status,
                cell: (r) => <InvStatusPill status={r.status} variant={r.statusVariant} />,
            },
            {
                id: 'period',
                header: 'Period',
                sortable: true,
                sortValue: (r) => r.period,
                cell: (r) => <span className="text-(length:--dashboard-font-small) text-(--dashboard-muted)">{r.period}</span>,
            },
            {
                id: 'date',
                header: 'Date',
                sortable: true,
                sortValue: (r) => r.date,
                cell: (r) => (
                    <span className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                        {r.date}
                    </span>
                ),
            },
            {
                id: 'credits',
                header: 'Credits',
                sortable: true,
                sortValue: (r) => r.credits,
                cell: (r) => (
                    <span className="font-mono font-semibold tabular-nums text-(--dashboard-text)">{r.credits}</span>
                ),
            },
            {
                id: 'action',
                header: 'Action',
                sortable: false,
                cell: (r) => (
                    <div className="flex flex-wrap justify-end gap-1">
                        {r.viewUrl ? (
                            <a
                                href={r.viewUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-(--dashboard-border) bg-(--dashboard-card) px-2 py-1 text-xs font-medium text-(--dashboard-text) hover:bg-(--dashboard-muted)/10"
                            >
                                <ArrowUpRight className="h-3 w-3" />
                                View
                            </a>
                        ) : null}
                        {r.pdfUrl ? (
                            <a
                                href={r.pdfUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-(--dashboard-border) bg-(--dashboard-card) px-2 py-1 text-xs font-medium text-(--dashboard-text) hover:bg-(--dashboard-muted)/10"
                            >
                                <Download className="h-3 w-3" />
                                PDF
                            </a>
                        ) : (
                            <Button type="button" variant="outline" disabled>
                                PDF unavailable
                            </Button>
                        )}
                    </div>
                ),
            },
        ];

        if (!creditBased) {
            return all.filter((c) => c.id !== 'credits');
        }

        return all;
    }, [creditBased]);

    return (
        <AdminPageShell title="Invoices" breadcrumbs={adminBreadcrumbs('Invoices')}>
            <AdminMetricsRow
                stats={[
                    {
                        label: 'Total',
                        value: String(stats.total),
                        hint: 'Last month · demo',
                        icon: FileText,
                        accent: 'primary',
                        trend: { direction: 'up', text: '2.84%' },
                    },
                    {
                        label: 'Paid',
                        value: String(stats.paid),
                        hint: 'Success rate · demo',
                        icon: BadgeCheck,
                        accent: 'success',
                        trend: { direction: 'up', text: '1.10%' },
                    },
                    {
                        label: 'Total paid',
                        value: stats.totalPaid,
                        hint: 'Prior period · demo',
                        icon: CircleDollarSign,
                        accent: 'info',
                        trend: { direction: 'down', text: '4.76%' },
                    },
                ]}
                insightItems={[
                    {
                        id: 'cash',
                        label: 'Cash trend',
                        icon: Activity,
                        accent: 'warning',
                        children: <AdminSparkArea data={chartData} />,
                    },
                    {
                        id: 'paid',
                        label: 'Paid mix',
                        icon: PieChart,
                        accent: 'danger',
                        children: <AdminMiniDonut data={paidMix} className="max-w-none" />,
                    },
                ]}
            />
            <div className="flex flex-col gap-4">
                <ReusableTable
                    variant="finance"
                    columns={columns}
                    data={invoices.data}
                    searchPlaceholder="Search invoices…"
                    emptyTitle="No invoices found"
                />
                <AdminTablePagination paginated={invoices} pageParam="page" variant="ledger" />
            </div>
        </AdminPageShell>
    );
}
