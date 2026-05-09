import {
    AdminMetricsRow,
    AdminPageShell,
    adminBreadcrumbs,
    adminToolbarButtonClass,
} from '@/components/admin/AdminPageShell';
import { AdminMiniDonut, AdminSparkArea } from '@/components/admin/admin-charts';
import { AdminTablePagination } from '@/components/admin/AdminTablePagination';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ReusableTable, type TableColumn } from '@/components/ui/ReusableTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { LaravelPaginator, PageProps } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { Activity, Percent, PieChart, Plus, TicketPercent, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';

interface CouponRow {
    id: number;
    code: string;
    name: string;
    coupon_type: string;
    percent_off: number | null;
    amount_off: number | null;
    currency: string | null;
    max_redemptions: number | null;
    is_active: boolean;
    times_redeemed: number;
    valid_until: string | null;
}

interface AdminCouponsPageProps extends PageProps {
    coupons: LaravelPaginator<CouponRow>;
    stats?: { total: number; active: number; expired: number; totalRedemptions: number };
}

function formatValue(row: CouponRow) {
    if (row.coupon_type === 'percent' && row.percent_off != null) {
        return `${row.percent_off}%`;
    }
    if (row.coupon_type === 'fixed_amount' && row.amount_off != null && row.currency) {
        return new Intl.NumberFormat(undefined, {
            style: 'currency',
            currency: row.currency,
        }).format(row.amount_off / 100);
    }
    return '—';
}

function formatDate(value: string | null) {
    if (!value) return '—';
    try {
        return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
    } catch {
        return value;
    }
}

const redemptionTrend = [
    { k: 'M1', v: 2 },
    { k: 'M2', v: 5 },
    { k: 'M3', v: 4 },
    { k: 'M4', v: 7 },
];

export default function CouponsIndex({ coupons, stats }: AdminCouponsPageProps) {
    const { flash } = usePage<AdminCouponsPageProps>().props;
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const deleteTarget = useMemo(() => {
        if (deleteId == null) return null;
        return coupons.data.find((c) => c.id === deleteId) ?? null;
    }, [deleteId, coupons.data]);

    const activeVsInactive = useMemo(() => {
        const active = stats?.active ?? coupons.data.filter((c) => c.is_active).length;
        const expired = stats?.expired ?? Math.max(0, coupons.data.length - active);
        return [
            { name: 'Active', value: active },
            { name: 'Inactive', value: expired },
        ];
    }, [stats, coupons.data]);

    const columns: TableColumn<CouponRow>[] = useMemo(
        () => [
            {
                id: 'code',
                header: 'Code',
                sortable: true,
                sortValue: (r) => r.code,
                cell: (r) => <span className="font-mono font-semibold text-(--dashboard-text)">{r.code}</span>,
            },
            {
                id: 'name',
                header: 'Name',
                sortable: true,
                sortValue: (r) => r.name,
                cell: (r) => <span className="max-w-[200px] truncate text-(--dashboard-text)">{r.name}</span>,
            },
            {
                id: 'type',
                header: 'Type',
                sortable: true,
                sortValue: (r) => r.coupon_type,
                cell: (r) => (
                    <span className="text-(--dashboard-muted)">
                        {r.coupon_type === 'percent' ? 'Percentage' : 'Fixed amount'}
                    </span>
                ),
            },
            {
                id: 'value',
                header: 'Value',
                sortable: true,
                sortValue: (r) => formatValue(r),
                cell: (r) => <span className="text-(--dashboard-text)">{formatValue(r)}</span>,
            },
            {
                id: 'redeemed',
                header: 'Redeemed',
                sortable: true,
                sortValue: (r) => r.times_redeemed,
                cell: (r) => <span className="tabular-nums text-(--dashboard-muted)">{r.times_redeemed}</span>,
            },
            {
                id: 'valid',
                header: 'Valid until',
                sortable: true,
                sortValue: (r) => r.valid_until ?? '',
                cell: (r) => <span className="text-(--dashboard-muted)">{formatDate(r.valid_until)}</span>,
            },
            {
                id: 'active',
                header: 'Active',
                sortable: true,
                sortValue: (r) => (r.is_active ? 1 : 0),
                cell: (r) => (
                    <StatusBadge variant={r.is_active ? 'success' : 'neutral'}>{r.is_active ? 'Yes' : 'No'}</StatusBadge>
                ),
            },
        ],
        [],
    );

    return (
        <AdminPageShell title="Coupons" breadcrumbs={adminBreadcrumbs('Coupons')}>
            <Dialog open={deleteId !== null} onOpenChange={(o) => !o && setDeleteId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete coupon?</DialogTitle>
                        <DialogDescription>
                            {deleteTarget ? (
                                <>
                                    Demo mode: <strong>{deleteTarget.code}</strong> would be removed in production.
                                </>
                            ) : null}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setDeleteId(null)}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                                if (deleteId == null) return;
                                const id = deleteId;
                                setDeleteId(null);
                                router.delete(route('admin.coupons.destroy', id), { preserveScroll: true });
                            }}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {flash?.success ? (
                <div className="rounded-(--dashboard-radius-card) border border-(--dashboard-success)/40 bg-(--dashboard-success)/10 px-4 py-3 text-(length:--dashboard-font-small) text-(--dashboard-success)">
                    {flash.success}
                </div>
            ) : null}
            {flash?.error ? (
                <div className="rounded-(--dashboard-radius-card) border border-(--dashboard-danger)/40 bg-(--dashboard-danger)/10 px-4 py-3 text-(length:--dashboard-font-small) text-(--dashboard-danger)">
                    {flash.error}
                </div>
            ) : null}

            <AdminMetricsRow
                stats={[
                    {
                        label: 'Total coupons',
                        value: String(stats?.total ?? coupons.data.length),
                        hint: 'All time',
                        icon: TicketPercent,
                        accent: 'primary',
                        trend: { direction: 'up', text: '2.84%' },
                    },
                    {
                        label: 'Total redemptions',
                        value: String(stats?.totalRedemptions ?? coupons.data.reduce((s, c) => s + c.times_redeemed, 0)),
                        hint: 'All time',
                        icon: TrendingUp,
                        accent: 'info',
                        trend: { direction: 'up', text: '1.98%' },
                    },
                    {
                        label: 'Active coupons',
                        value: String(stats?.active ?? coupons.data.filter((c) => c.is_active).length),
                        hint: 'Currently active',
                        icon: Percent,
                        accent: 'success',
                        trend: { direction: 'down', text: '0.42%' },
                    },
                ]}
                insightItems={[
                    {
                        id: 'redemptions',
                        label: 'Redemption trend',
                        icon: Activity,
                        accent: 'warning',
                        children: <AdminSparkArea data={redemptionTrend} />,
                    },
                    {
                        id: 'split',
                        label: 'Active split',
                        icon: PieChart,
                        accent: 'danger',
                        children: <AdminMiniDonut data={activeVsInactive} className="max-w-none" />,
                    },
                ]}
            />
            <div className="flex flex-col gap-4">
                <ReusableTable
                    variant="finance"
                    columns={columns}
                    data={coupons.data}
                    searchPlaceholder="Search coupons…"
                    toolbarEnd={
                        <Link href={route('admin.coupons.create')} className={adminToolbarButtonClass('primary')}>
                            <Plus className="size-4 shrink-0" aria-hidden />
                            Create coupon
                        </Link>
                    }
                    getRowActions={(row) => [
                        {
                            label: 'Edit',
                            onSelect: () => router.visit(route('admin.coupons.edit', row.id)),
                        },
                        { label: 'Delete', onSelect: () => setDeleteId(row.id) },
                    ]}
                />
                <AdminTablePagination paginated={coupons} pageParam="page" />
            </div>
        </AdminPageShell>
    );
}
