import { AdminMetricsRow, AdminPageShell, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { AdminMiniBarChart, AdminSparkArea } from '@/components/admin/admin-charts';
import { AdminTablePagination } from '@/components/admin/AdminTablePagination';
import { ReusableTable, type TableColumn } from '@/components/ui/ReusableTable';
import type { LaravelPaginator, PageProps } from '@/types';
import type { TransactionRow, TransactionStatusVariant } from '@/types/admin';
import { Activity, BarChart3, CreditCard, Landmark, Receipt } from 'lucide-react';
import { useMemo } from 'react';

import { cn } from '@/lib/utils';

interface TransactionsPageProps extends PageProps {
    transactions: LaravelPaginator<TransactionRow>;
    stats: {
        total: number;
        successful: number;
        totalReceived: string;
    };
}

function TxStatusPill({ status, variant }: { status: string; variant: TransactionStatusVariant }) {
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

const volumeDemo = [
    { k: 'W1', v: 4 },
    { k: 'W2', v: 7 },
    { k: 'W3', v: 5 },
    { k: 'W4', v: 9 },
];

export default function Transactions({ transactions, stats }: TransactionsPageProps) {
    const paidVsFailed = useMemo(() => {
        const ok = transactions.data.filter((r) => r.statusVariant === 'success').length;
        const bad = transactions.data.length - ok;
        return [
            { name: 'Paid', value: ok },
            { name: 'Other', value: Math.max(0, bad) },
        ];
    }, [transactions.data]);

    const columns: TableColumn<TransactionRow>[] = useMemo(
        () => [
            {
                id: 'ref',
                header: 'Transaction ID',
                sortable: true,
                sortValue: (r) => r.reference,
                cell: (r) => (
                    <span className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-text)">
                        {r.reference}
                    </span>
                ),
            },
            {
                id: 'user',
                header: 'User',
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
                id: 'type',
                header: 'Type',
                sortable: true,
                sortValue: (r) => r.type,
                cell: (r) => <span className="text-(--dashboard-muted)">{r.type}</span>,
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
                id: 'amount',
                header: 'Amount',
                sortable: true,
                sortValue: (r) => r.amount,
                cell: (r) => (
                    <span className="font-mono font-semibold tabular-nums text-(--dashboard-text)">{r.amount}</span>
                ),
            },
            {
                id: 'method',
                header: 'Method',
                sortable: true,
                sortValue: (r) => r.method,
                cell: (r) => <span className="text-(--dashboard-muted)">{r.method}</span>,
            },
            {
                id: 'status',
                header: 'Status',
                sortable: true,
                sortValue: (r) => r.status,
                cell: (r) => <TxStatusPill status={r.status} variant={r.statusVariant} />,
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
        ],
        [],
    );

    return (
        <AdminPageShell title="Transactions" breadcrumbs={adminBreadcrumbs('Transactions')}>
            <AdminMetricsRow
                stats={[
                    {
                        label: 'Total attempts',
                        value: String(stats.total),
                        hint: 'Rolling 7d · demo',
                        icon: Receipt,
                        accent: 'primary',
                        trend: { direction: 'up', text: '0.72%' },
                    },
                    {
                        label: 'Successful',
                        value: String(stats.successful),
                        hint: 'Conversion · demo',
                        icon: CreditCard,
                        accent: 'success',
                        trend: { direction: 'up', text: '2.18%' },
                    },
                    {
                        label: 'Total received',
                        value: stats.totalReceived,
                        hint: 'Last month · demo',
                        icon: Landmark,
                        accent: 'info',
                        trend: { direction: 'down', text: '1.55%' },
                    },
                ]}
                insightItems={[
                    {
                        id: 'volume',
                        label: 'Volume trend',
                        icon: Activity,
                        accent: 'warning',
                        children: <AdminSparkArea data={volumeDemo} />,
                    },
                    {
                        id: 'outcome',
                        label: 'Outcome mix',
                        icon: BarChart3,
                        accent: 'danger',
                        children: <AdminMiniBarChart data={paidVsFailed} />,
                    },
                ]}
            />
            <div className="flex flex-col gap-4">
                <ReusableTable
                    variant="finance"
                    columns={columns}
                    data={transactions.data}
                    searchPlaceholder="Search transactions…"
                    emptyTitle="No transactions found"
                />
                <AdminTablePagination paginated={transactions} pageParam="page" variant="ledger" />
            </div>
        </AdminPageShell>
    );
}
