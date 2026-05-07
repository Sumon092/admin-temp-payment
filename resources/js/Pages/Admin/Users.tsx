import { AdminMetricsRow, AdminPageShell, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { AdminMiniDonut, AdminSparkArea } from '@/components/admin/admin-charts';
import { AdminTablePagination } from '@/components/admin/AdminTablePagination';
import {
    adminUserInitials,
    formatAdminUserWhen,
    RoleBadge,
    StatusPill,
    TypeBadge,
} from '@/components/admin/admin-user-badges';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    ReusableTable,
    reusableTableToolbarFieldClassName,
    type TableColumn,
} from '@/components/ui/ReusableTable';
import { cn } from '@/lib/utils';
import type { AdminUserRow, AdminUsersPageProps } from '@/types/admin';
import { router, usePage } from '@inertiajs/react';
import { PieChart, Search, TrendingUp, UserCheck, Users } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

export default function AdminUsers({ stats, users, filters, filterOptions, signupTrend }: AdminUsersPageProps) {
    const { auth, flash, creditBased = false } = usePage<AdminUsersPageProps>().props;
    const currentUserId = auth.user?.id ?? 0;

    const [search, setSearch] = useState(filters.search);
    const [role, setRole] = useState(filters.role);
    const [status, setStatus] = useState(filters.status);
    const [perPage, setPerPage] = useState(String(filters.per_page));
    const [deleteOpen, setDeleteOpen] = useState<{ id: number; name: string } | null>(null);

    const searchFilterBoot = useRef(true);
    useEffect(() => {
        if (searchFilterBoot.current) {
            searchFilterBoot.current = false;
            return;
        }
        const id = window.setTimeout(() => {
            const pp = Number(perPage);
            router.get(
                route('admin.users.index'),
                {
                    search,
                    role,
                    status,
                    per_page: [12, 25, 50, 100].includes(pp) ? pp : 12,
                    page: 1,
                },
                { preserveState: true, replace: true },
            );
        }, 320);
        return () => window.clearTimeout(id);
    }, [search]);

    const facetFilterBoot = useRef(true);
    useEffect(() => {
        if (facetFilterBoot.current) {
            facetFilterBoot.current = false;
            return;
        }
        const pp = Number(perPage);
        router.get(
            route('admin.users.index'),
            {
                search,
                role,
                status,
                per_page: [12, 25, 50, 100].includes(pp) ? pp : 12,
                page: 1,
            },
            { preserveState: true, replace: true },
        );
    }, [role, status, perPage]);

    useEffect(() => {
        setSearch(filters.search);
        setRole(filters.role);
        setStatus(filters.status);
        setPerPage(String(filters.per_page));
    }, [filters.search, filters.role, filters.status, filters.per_page]);

    const activeMix = useMemo(
        () => [
            { name: 'Active', value: stats.activeUsers },
            { name: 'Other', value: Math.max(0, stats.totalUsers - stats.activeUsers) },
        ],
        [stats.activeUsers, stats.totalUsers],
    );

    const columns: TableColumn<AdminUserRow>[] = useMemo(() => {
        const all: TableColumn<AdminUserRow>[] = [
            {
                id: 'id',
                header: 'ID',
                sortable: true,
                sortValue: (r) => r.id,
                cell: (r) => (
                    <span className="font-mono text-xs tabular-nums text-(--dashboard-primary)">#{r.id}</span>
                ),
            },
            {
                id: 'member',
                header: 'Member',
                sortable: true,
                sortValue: (r) => r.name,
                cell: (r) => (
                    <div className="flex min-w-0 items-center gap-2">
                        <Avatar className="h-8 w-8 ring-1 ring-(--dashboard-border)">
                            {r.avatar ? <AvatarImage src={r.avatar} alt="" /> : null}
                            <AvatarFallback className="bg-(--dashboard-primary) text-[10px] font-semibold text-(--dashboard-sidebar-active-fg)">
                                {adminUserInitials(r.name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <span className="block truncate font-semibold text-(--dashboard-text)">{r.name}</span>
                            <StatusPill status={r.status} />
                        </div>
                    </div>
                ),
            },
            {
                id: 'email',
                header: 'Email',
                sortable: true,
                sortValue: (r) => r.email,
                className: 'max-w-[200px]',
                cell: (r) => (
                    <span className="line-clamp-2 break-all text-(--dashboard-primary)">{r.email}</span>
                ),
            },
            {
                id: 'role',
                header: 'Role',
                sortable: true,
                sortValue: (r) => r.role,
                cell: (r) => <RoleBadge role={r.role} />,
            },
            {
                id: 'used',
                header: 'Used',
                sortable: true,
                sortValue: (r) => r.credits_used,
                cell: (r) => (
                    <span className="font-mono tabular-nums text-(--dashboard-info)">{nf.format(r.credits_used)}</span>
                ),
            },
            {
                id: 'left',
                header: 'Left',
                sortable: true,
                sortValue: (r) => r.remaining_credits,
                cell: (r) => (
                    <span className="font-mono tabular-nums text-(--dashboard-success)">
                        {nf.format(r.remaining_credits)}
                    </span>
                ),
            },
            {
                id: 'plan',
                header: 'Plan',
                sortable: true,
                sortValue: (r) => r.plan_credits,
                cell: (r) => (
                    <span className="font-mono tabular-nums text-(--dashboard-warning)">{nf.format(r.plan_credits)}</span>
                ),
            },
            {
                id: 'type',
                header: 'Type',
                sortable: true,
                sortValue: (r) => r.type,
                cell: (r) => <TypeBadge type={r.type} />,
            },
            {
                id: 'last',
                header: 'Last login',
                sortable: true,
                sortValue: (r) => r.last_login_at ?? '',
                cell: (r) => (
                    <span className="text-(length:--dashboard-font-small) text-(--dashboard-text)">
                        {formatAdminUserWhen(r.last_login_at)}
                    </span>
                ),
            },
            {
                id: 'ip',
                header: 'IP',
                sortable: true,
                sortValue: (r) => r.last_login_ip ?? '',
                cell: (r) => (
                    <span className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                        {r.last_login_ip ?? '—'}
                    </span>
                ),
            },
        ];

        if (!creditBased) {
            return all.filter((c) => !['used', 'left', 'plan'].includes(c.id));
        }

        return all;
    }, [creditBased]);

    const filterSlot = (
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="relative min-w-[12rem] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-(--dashboard-muted)" />
                <Input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Name, email, or @username"
                    className={cn(reusableTableToolbarFieldClassName, 'w-full pl-9')}
                    aria-label="Search users"
                />
            </div>
            <div className="min-w-[10rem]">
                <span className="mb-1 block text-xs font-medium text-(--dashboard-muted)">Role</span>
                <Select value={role} onValueChange={(v) => v != null && setRole(String(v))}>
                    <SelectTrigger className="h-9 w-full min-w-0">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {filterOptions.roles.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                                {o.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div className="min-w-[10rem]">
                <span className="mb-1 block text-xs font-medium text-(--dashboard-muted)">Status</span>
                <Select value={status} onValueChange={(v) => v != null && setStatus(String(v))}>
                    <SelectTrigger className="h-9 w-full min-w-0">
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
            <div className="min-w-[8rem]">
                <span className="mb-1 block text-xs font-medium text-(--dashboard-muted)">Per page</span>
                <Select value={perPage} onValueChange={(v) => v != null && setPerPage(String(v))}>
                    <SelectTrigger className="h-9 w-full min-w-0">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {['12', '25', '50', '100'].map((v) => (
                            <SelectItem key={v} value={v}>
                                {v}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );

    return (
        <AdminPageShell title="User management" breadcrumbs={adminBreadcrumbs('User management')}>
            <Dialog open={deleteOpen !== null} onOpenChange={(o) => !o && setDeleteOpen(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete user?</DialogTitle>
                        <DialogDescription>
                            This permanently removes <strong>{deleteOpen?.name}</strong> and cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setDeleteOpen(null)}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                                if (deleteOpen === null) {
                                    return;
                                }
                                router.delete(route('admin.users.destroy', deleteOpen.id), {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteOpen(null),
                                });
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
                className="lg:grid-cols-4 2xl:grid-cols-4"
                stats={[
                    {
                        label: 'Total users',
                        value: nf.format(stats.totalUsers),
                        hint: 'All accounts in the database',
                        icon: Users,
                        accent: 'primary',
                    },
                    {
                        label: 'Active users',
                        value: nf.format(stats.activeUsers),
                        hint: 'Accounts marked active',
                        icon: UserCheck,
                        accent: 'success',
                    },
                ]}
                insightItems={[
                    {
                        id: 'signups',
                        label: 'Signups by day',
                        icon: TrendingUp,
                        accent: 'info',
                        children: <AdminSparkArea data={signupTrend} />,
                    },
                    {
                        id: 'active',
                        label: 'Status mix',
                        icon: PieChart,
                        accent: 'warning',
                        children: <AdminMiniDonut data={activeMix} className="max-w-none" />,
                    },
                ]}
            />
            <div className="flex flex-col gap-4">
                <ReusableTable
                    variant="finance"
                    columns={columns}
                    data={users.data}
                    searchable={false}
                    searchPlaceholder="Search users…"
                    filterSlot={filterSlot}
                    emptyTitle="No members match"
                    emptyDescription="Relax filters or clear search to see your directory again."
                    getRowActions={(row) => {
                        const isSelf = row.id === currentUserId;
                        const canImpersonate = !isSelf && !row.is_admin;
                        const actions: { label: string; onSelect: () => void }[] = [
                            { label: 'View detail', onSelect: () => router.visit(route('admin.users.show', row.id)) },
                            { label: 'Edit', onSelect: () => router.visit(route('admin.users.edit', row.id)) },
                        ];
                        if (canImpersonate) {
                            actions.push({
                                label: 'Login as user',
                                onSelect: () =>
                                    router.post(route('admin.users.impersonate', row.id), {}, { preserveScroll: true }),
                            });
                        }
                        if (!isSelf) {
                            actions.push({
                                label: row.is_active ? 'Deactivate' : 'Activate',
                                onSelect: () =>
                                    router.patch(
                                        route('admin.users.update', row.id),
                                        { is_active: !row.is_active },
                                        { preserveScroll: true },
                                    ),
                            });
                            actions.push({
                                label: 'Delete user',
                                onSelect: () => setDeleteOpen({ id: row.id, name: row.name }),
                            });
                        }
                        return actions;
                    }}
                />
                <AdminTablePagination paginated={users} pageParam="page" />
            </div>
        </AdminPageShell>
    );
}
