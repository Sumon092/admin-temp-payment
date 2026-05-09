import {
    AdminPageShell,
    AdminMetricsRow,
    adminBreadcrumbs,
} from '@/components/admin/AdminPageShell';
import { AdminMiniBarChart, AdminSparkArea } from '@/components/admin/admin-charts';
import { AdminTablePagination } from '@/components/admin/AdminTablePagination';
import { formatAdminUserWhen } from '@/components/admin/admin-user-badges';
import { ReusableTable, type TableColumn } from '@/components/ui/ReusableTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { AccountLogRow } from '@/types/admin';
import type { LaravelPaginator, PageProps } from '@/types';
import { Link } from '@inertiajs/react';
import { Activity, BarChart3, ClipboardList, ShieldAlert, UserMinus } from 'lucide-react';
import { useMemo } from 'react';

interface AccountLogsPageProps extends PageProps {
    logs: LaravelPaginator<AccountLogRow>;
    stats?: { total: number; soft: number; permanent: number };
    activityTrend?: { k: string; v: number }[];
}

const activityFallback = [
    { k: 'D1', v: 0 },
    { k: 'D2', v: 0 },
    { k: 'D3', v: 0 },
    { k: 'D4', v: 0 },
];

export default function AccountLogs({ logs, stats, activityTrend }: AccountLogsPageProps) {
    const soft = stats?.soft ?? logs.data.filter((r) => r.removal_type === 'soft').length;
    const perm = stats?.permanent ?? logs.data.filter((r) => r.removal_type === 'permanent').length;
    const sparkData = activityTrend && activityTrend.length > 0 ? activityTrend : activityFallback;
    const barData = useMemo(
        () => [
            { name: 'Soft', value: soft },
            { name: 'Permanent', value: perm },
        ],
        [soft, perm],
    );

    const columns: TableColumn<AccountLogRow>[] = useMemo(
        () => [
            {
                id: 'when',
                header: 'When',
                sortable: true,
                sortValue: (r) => r.created_at,
                cell: (r) => (
                    <span className="tabular-nums text-(--dashboard-text)">{formatAdminUserWhen(r.created_at)}</span>
                ),
            },
            {
                id: 'user',
                header: 'User',
                sortable: true,
                sortValue: (r) => r.name,
                cell: (r) => <span className="font-medium text-(--dashboard-text)">{r.name}</span>,
            },
            {
                id: 'email',
                header: 'Email',
                sortable: true,
                sortValue: (r) => r.email,
                cell: (r) => <span className="text-(--dashboard-muted)">{r.email}</span>,
            },
            {
                id: 'type',
                header: 'Type',
                sortable: true,
                sortValue: (r) => r.removal_type,
                cell: (r) => (
                    <StatusBadge variant={r.removal_type === 'soft' ? 'warning' : 'danger'}>
                        {r.removal_type === 'soft' ? 'Soft' : 'Permanent'}
                    </StatusBadge>
                ),
            },
            {
                id: 'admin',
                header: 'By admin',
                sortable: true,
                sortValue: (r) => r.admin_name,
                cell: (r) => <span className="text-(--dashboard-text)">{r.admin_name}</span>,
            },
            {
                id: 'uid',
                header: 'User ID',
                sortable: true,
                sortValue: (r) => r.subject_user_id ?? 0,
                cell: (r) => (
                    <span className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                        {r.subject_user_id != null ? `#${r.subject_user_id}` : '—'}
                    </span>
                ),
            },
        ],
        [],
    );

    return (
        <AdminPageShell title="Account logs" breadcrumbs={adminBreadcrumbs('Account logs')}>
            <div className="mb-2">
                <Link
                    href={route('admin.users.index')}
                    className="inline-flex items-center gap-2 text-(length:--dashboard-font-small) font-medium text-(--dashboard-primary) hover:underline"
                >
                    ← Back to user management
                </Link>
            </div>

            <AdminMetricsRow
                stats={[
                    {
                        label: 'Total removals',
                        value: String(stats?.total ?? logs.total),
                        hint: 'All time',
                        icon: ClipboardList,
                        accent: 'primary',
                        trend: { direction: 'down', text: '2.18%' },
                    },
                    {
                        label: 'Soft removals',
                        value: String(soft),
                        hint: 'All time',
                        icon: UserMinus,
                        accent: 'warning',
                        trend: { direction: 'up', text: '0.64%' },
                    },
                    {
                        label: 'Permanent',
                        value: String(perm),
                        hint: 'All time',
                        icon: ShieldAlert,
                        accent: 'danger',
                        trend: { direction: 'down', text: '4.76%' },
                    },
                ]}
                insightItems={[
                    {
                        id: 'volume',
                        label: 'Activity volume',
                        icon: Activity,
                        accent: 'info',
                        children: <AdminSparkArea data={sparkData} />,
                    },
                    {
                        id: 'by-type',
                        label: 'By removal type',
                        icon: BarChart3,
                        accent: 'success',
                        children: <AdminMiniBarChart data={barData} />,
                    },
                ]}
            />
            <div className="flex flex-col gap-4">
                <ReusableTable
                    variant="finance"
                    columns={columns}
                    data={logs.data}
                    searchPlaceholder="Search logs…"
                    emptyTitle="No removal records yet"
                    emptyDescription="When removals occur, they will appear in this ledger."
                />
                <AdminTablePagination paginated={logs} pageParam="page" />
            </div>
        </AdminPageShell>
    );
}
