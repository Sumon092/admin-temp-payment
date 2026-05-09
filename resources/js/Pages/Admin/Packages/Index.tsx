import {
    AdminMetricsRow,
    AdminPageShell,
    adminBreadcrumbs,
    adminToolbarButtonClass,
} from '@/components/admin/AdminPageShell';
import { AdminTablePagination } from '@/components/admin/AdminTablePagination';
import { Button } from '@/components/ui/button';
import { ReusableTable, type TableColumn } from '@/components/ui/ReusableTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { LaravelPaginator, PageProps } from '@/types';
import { cn } from '@/lib/utils';
import { Link, router, usePage } from '@inertiajs/react';
import { CreditCard, Layers, Package2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface ProductRow {
    id: number;
    stripe_product_id: string;
    name: string;
    package_type: string;
    payment_type?: string;
    /** Either `All` or `_` (single value per row). */
    user_scope?: string;
    credit_limit: number;
    status: string;
    description?: string | null;
    active: boolean;
    total_prices: number;
    total_items: number;
    last_synced_at?: string | null;
}

interface AdminPackagesPageProps extends PageProps {
    products: LaravelPaginator<ProductRow>;
    /** False until webhook secret is set and at least one signed event was verified. */
    canCreatePackages?: boolean;
    /** Human-readable reason when {@link canCreatePackages} is false (also use as tooltip). */
    packagesCreateBlockReason?: string | null;
}

const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

function formatWhen(value?: string | null) {
    if (!value) return '—';
    try {
        return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
            new Date(value),
        );
    } catch {
        return value;
    }
}

function formatPaymentTypeLabel(raw: string) {
    const m = raw.trim().toLowerCase();
    if (m === '') return '—';
    return m
        .split(/[-_ ]+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}

export default function PackagesIndex({
    products,
    canCreatePackages = false,
    packagesCreateBlockReason,
}: AdminPackagesPageProps) {
    const { creditBased = false } = usePage<AdminPackagesPageProps>().props;
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [detail, setDetail] = useState<ProductRow | null>(null);

    const deleteTarget = useMemo(() => {
        if (deleteTargetId == null) return null;
        return products.data.find((p) => p.id === deleteTargetId) ?? null;
    }, [deleteTargetId, products.data]);

    const totalCredits = useMemo(
        () => products.data.reduce((s, p) => s + p.credit_limit, 0),
        [products.data],
    );

    const totalPricesOnPage = useMemo(
        () => products.data.reduce((s, p) => s + p.total_prices, 0),
        [products.data],
    );

    const columns: TableColumn<ProductRow>[] = useMemo(() => {
        const all: TableColumn<ProductRow>[] = [
            {
                id: 'id',
                header: 'ID',
                sortable: true,
                sortValue: (r) => r.id,
                cell: (r) => (
                    <span className="font-mono text-xs text-(--dashboard-muted)">#{r.id}</span>
                ),
            },
            {
                id: 'package',
                header: 'Package',
                sortable: true,
                sortValue: (r) => r.name,
                cell: (r) => (
                    <div className="min-w-0 max-w-[240px]">
                        <p className="truncate font-semibold text-(--dashboard-text)">{r.name}</p>
                        <p className="truncate text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                            {r.description || 'No description'}
                        </p>
                    </div>
                ),
            },
            {
                id: 'type',
                header: 'Type',
                sortable: true,
                sortValue: (r) => r.package_type,
                cell: (r) => (
                    <span className="rounded-md border border-(--dashboard-border) bg-(--dashboard-surface) px-2 py-0.5 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                        {r.package_type.replaceAll('_', ' ')}
                    </span>
                ),
            },
            {
                id: 'paymentType',
                header: 'Payment type',
                sortable: true,
                sortValue: (r) => r.payment_type ?? '',
                cell: (r) => (
                    <span className="rounded-md border border-(--dashboard-border) bg-(--dashboard-surface) px-2 py-0.5 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                        {formatPaymentTypeLabel(r.payment_type ?? '')}
                    </span>
                ),
            },
            {
                id: 'status',
                header: 'Status',
                sortable: true,
                sortValue: (r) => r.status,
                cell: (r) => (
                    <StatusBadge
                        variant={
                            r.status === 'active' ? 'success' : r.status === 'draft' ? 'warning' : 'neutral'
                        }
                    >
                        {r.status}
                    </StatusBadge>
                ),
            },
            {
                id: 'credits',
                header: 'Credits',
                sortable: true,
                sortValue: (r) => r.credit_limit,
                cell: (r) => (
                    <span className="font-mono tabular-nums text-(--dashboard-text)">{nf.format(r.credit_limit)}</span>
                ),
            },
            {
                id: 'prices',
                header: 'Prices',
                sortable: true,
                sortValue: (r) => r.total_prices,
                cell: (r) => (
                    <span className="font-mono tabular-nums text-(--dashboard-text)">{r.total_prices}</span>
                ),
            },
            {
                id: 'user',
                header: 'User',
                sortable: true,
                sortValue: (r) => r.user_scope ?? 'All',
                cell: (r) => {
                    const v = r.user_scope ?? 'All';
                    return (
                        <span
                            className={
                                v === '_'
                                    ? 'font-mono text-(length:--dashboard-font-small) text-(--dashboard-muted)'
                                    : 'font-semibold text-(--dashboard-text)'
                            }
                        >
                            {v}
                        </span>
                    );
                },
            },
            {
                id: 'sync',
                header: 'Last sync',
                sortable: true,
                sortValue: (r) => r.last_synced_at ?? '',
                cell: (r) => (
                    <span className="text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                        {formatWhen(r.last_synced_at)}
                    </span>
                ),
            },
        ];

        if (!creditBased) {
            return all.filter((c) => c.id !== 'credits');
        }

        return all;
    }, [creditBased]);

    return (
        <AdminPageShell title="Subscription packages" breadcrumbs={adminBreadcrumbs('Subscription packages')}>
            <Dialog open={deleteTargetId !== null} onOpenChange={(o) => !o && setDeleteTargetId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete package?</DialogTitle>
                        <DialogDescription>
                            {deleteTarget ? (
                                <>
                                    Permanently remove <strong>{deleteTarget.name}</strong>? This cannot be undone.
                                </>
                            ) : null}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setDeleteTargetId(null)}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                                if (deleteTargetId == null) {
                                    return;
                                }
                                const id = deleteTargetId;
                                setDeleteTargetId(null);
                                router.delete(route('admin.packages.destroy', id), { preserveScroll: true });
                            }}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={detail !== null} onOpenChange={(o) => !o && setDetail(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{detail?.name}</DialogTitle>
                        <DialogDescription>Package summary from the database.</DialogDescription>
                    </DialogHeader>
                    <ul className="space-y-2 text-(length:--dashboard-font-small) text-(--dashboard-text)">
                        {creditBased ? (
                            <li>
                                <span className="text-(--dashboard-muted)">Credits: </span>
                                {detail ? nf.format(detail.credit_limit) : '—'}
                            </li>
                        ) : null}
                        <li>
                            <span className="text-(--dashboard-muted)">Stripe ID: </span>
                            <span className="font-mono">{detail?.stripe_product_id}</span>
                        </li>
                    </ul>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setDetail(null)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <AdminMetricsRow
                stats={[
                    {
                        label: 'Packages on page',
                        value: String(products.data.length),
                        hint: 'Current result page',
                        icon: Package2,
                        accent: 'primary',
                    },
                    creditBased
                        ? {
                              label: 'Credits (page)',
                              value: nf.format(totalCredits),
                              hint: 'Sum of credit limits on this page',
                              icon: CreditCard,
                              accent: 'info',
                          }
                        : {
                              label: 'Prices (page)',
                              value: String(totalPricesOnPage),
                              hint: 'Count of price rows on this page',
                              icon: CreditCard,
                              accent: 'info',
                          },
                    {
                        label: 'Total packages',
                        value: String(products.total),
                        hint: 'Matching database rows',
                        icon: Layers,
                        accent: 'success',
                    },
                ]}
                insightItems={[]}
            />
            <div className="flex flex-col gap-4">
                {!canCreatePackages && packagesCreateBlockReason ? (
                    <p
                        role="status"
                        className="rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-surface) px-4 py-3 text-(length:--dashboard-font-small) text-(--dashboard-muted)"
                    >
                        {packagesCreateBlockReason}
                    </p>
                ) : null}
                <ReusableTable
                    variant="finance"
                    columns={columns}
                    data={products.data}
                    searchPlaceholder="Search packages…"
                    toolbarEnd={
                        canCreatePackages ? (
                            <Link href={route('admin.packages.create')} className={adminToolbarButtonClass('primary')}>
                                Create package
                            </Link>
                        ) : (
                            <span
                                className={cn(
                                    adminToolbarButtonClass('muted'),
                                    'cursor-not-allowed opacity-70',
                                )}
                                title={packagesCreateBlockReason ?? undefined}
                            >
                                Create package (blocked)
                            </span>
                        )
                    }
                    getRowActions={(row) => [
                        { label: 'View', onSelect: () => setDetail(row) },
                        { label: 'Edit', onSelect: () => router.visit(route('admin.packages.edit', row.id)) },
                        { label: 'Delete', onSelect: () => setDeleteTargetId(row.id) },
                    ]}
                />
                <AdminTablePagination paginated={products} pageParam="page" />
            </div>
        </AdminPageShell>
    );
}
