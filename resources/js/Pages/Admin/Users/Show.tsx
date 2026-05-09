import { AdminPageSection } from '@/components/admin/AdminPageSection';
import { AdminMetricsRow, AdminPageShell, type AdminStatItem } from '@/components/admin/AdminPageShell';
import {
    adminUserInitials,
    formatAdminUserDateShort,
    formatAdminUserWhen,
    RoleBadge,
    StatusPill,
    TypeBadge,
} from '@/components/admin/admin-user-badges';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { AdminUserDetailPageProps } from '@/types/admin';
import { Link, router, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Calendar,
    Coins,
    CreditCard,
    Package,
    Pencil,
    Scale,
    User,
    Zap,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';

const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

function EmptyState({
    icon: Icon,
    title,
    description,
}: {
    icon: typeof Package;
    title: string;
    description: string;
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-bg) px-6 py-12 text-center sm:py-14">
            <div className="mb-4 flex h-14 w-14 shrink-0 items-center justify-center rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-card) text-(--dashboard-primary)">
                <Icon className="h-7 w-7" strokeWidth={1.75} aria-hidden />
            </div>
            <p className="text-(length:--dashboard-font-h5) font-semibold tracking-tight text-(--dashboard-text)">
                {title}
            </p>
            <p className="mt-2 max-w-sm text-(length:--dashboard-font-small) leading-relaxed text-(--dashboard-muted)">
                {description}
            </p>
        </div>
    );
}

function ProfileDetailField({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="min-w-0">
            <p className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted)">{label}</p>
            <div className="mt-1.5 text-(length:--dashboard-font-p) font-semibold text-(--dashboard-text)">
                {children}
            </div>
        </div>
    );
}

export default function AdminUserShow({
    user,
    subscriptionCount,
    creditPackages,
    creditSummary,
    creditTransactions,
}: AdminUserDetailPageProps) {
    const { auth, flash, errors, creditBased = false } = usePage<AdminUserDetailPageProps>().props;
    const currentUserId = auth.user?.id ?? 0;
    const isSelf = user.id === currentUserId;

    const [addAmount, setAddAmount] = useState('');
    const [addReason, setAddReason] = useState('');
    const [removeAmount, setRemoveAmount] = useState('');
    const [removeReason, setRemoveReason] = useState('');
    const [creditSubmitting, setCreditSubmitting] = useState<'add' | 'remove' | null>(null);

    const flashBanner = useMemo(() => {
        if (flash?.success) {
            return { tone: 'success' as const, text: flash.success };
        }
        if (flash?.error) {
            return { tone: 'error' as const, text: flash.error };
        }
        return null;
    }, [flash?.success, flash?.error]);

    const hasPackages = creditPackages.length > 0;

    const detailStats: AdminStatItem[] = useMemo(() => {
        const items: AdminStatItem[] = [
            ...(creditBased && creditSummary
                ? [
                      {
                          label: 'Credits remaining',
                          value: nf.format(creditSummary.remaining_credits),
                          icon: Coins,
                          accent: 'primary' as const,
                      },
                  ]
                : []),
            {
                label: 'Subscriptions',
                value: nf.format(subscriptionCount),
                icon: CreditCard,
                accent: 'info',
            },
            {
                label: 'Member since',
                value: formatAdminUserDateShort(user.created_at),
                icon: Calendar,
                accent: 'success',
            },
            {
                label: 'Last login',
                value: formatAdminUserDateShort(user.last_login_at),
                icon: Zap,
                accent: 'warning',
            },
        ];

        return items;
    }, [creditBased, creditSummary, user.created_at, user.last_login_at, subscriptionCount]);

    return (
        <AdminPageShell
            title={user.name}
            breadcrumbs={[
                { label: 'Admin', href: route('admin.dashboard') },
                { label: 'Users', href: route('admin.users.index') },
                { label: user.name },
            ]}
        >
            {flashBanner ? (
                <div
                    className={cn(
                        'rounded-(--dashboard-radius-card) border px-4 py-3 text-(length:--dashboard-font-small)',
                        flashBanner.tone === 'success'
                            ? 'border-(--dashboard-success)/40 bg-(--dashboard-success)/10 text-(--dashboard-success)'
                            : 'border-(--dashboard-danger)/40 bg-(--dashboard-danger)/10 text-(--dashboard-danger)',
                    )}
                >
                    {flashBanner.text}
                </div>
            ) : null}

            <PageHeader
                title={user.name}
                description="Account overview, packages, and credit adjustments."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={route('admin.users.index')}
                            className={cn(
                                buttonVariants({ variant: 'outline', size: 'default' }),
                                'border-(--dashboard-border) text-(--dashboard-text)',
                            )}
                        >
                            <ArrowLeft className="size-4 shrink-0" strokeWidth={2} />
                            Users
                        </Link>
                        <Link
                            href={route('admin.users.edit', user.id)}
                            className={cn(buttonVariants({ size: 'default' }), 'gap-2')}
                        >
                            <Pencil className="size-4 shrink-0" strokeWidth={2} />
                            Edit user
                        </Link>
                    </div>
                }
            />

            <AdminMetricsRow
                className="xl:grid-cols-4"
                delay={0.04}
                stats={detailStats}
                insightItems={[]}
            />

            <div className="grid gap-(--dashboard-gap-section) lg:grid-cols-12 lg:items-start">
                <motion.section
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 }}
                    className="space-y-(--dashboard-gap-section) lg:col-span-8"
                >
                    <AdminPageSection
                        delay={0.08}
                        title="Profile"
                        description="Identity, access, and credit posture for this account."
                        icon={User}
                    >
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
                            <Avatar className="mx-auto size-20 shrink-0 ring-2 ring-(--dashboard-border) sm:mx-0">
                                {user.avatar ? <AvatarImage src={user.avatar} alt="" /> : null}
                                <AvatarFallback className="bg-(--dashboard-primary) text-(length:--dashboard-font-h5) font-semibold text-(--dashboard-sidebar-active-fg)">
                                    {adminUserInitials(user.name)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1 space-y-4 text-center sm:text-left">
                                <div>
                                    <p className="text-(length:--dashboard-font-h4) font-semibold tracking-tight text-(--dashboard-text)">
                                        {user.name}
                                    </p>
                                    <p className="mt-1 break-all text-(length:--dashboard-font-small) text-(--dashboard-primary)">
                                        {user.email}
                                    </p>
                                </div>
                                <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                                    <RoleBadge role={user.role} />
                                    <TypeBadge type={user.type} />
                                    <StatusPill status={user.status} />
                                </div>
                            </div>
                        </div>
                        <div
                            className={cn(
                                'mt-6 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-bg) p-4 sm:p-5',
                                'sm:mt-5',
                            )}
                        >
                            <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-6">
                                <ProfileDetailField label="Username">
                                    <span className="font-mono text-(length:--dashboard-font-p)">
                                        {user.username ? `@${user.username}` : '—'}
                                    </span>
                                </ProfileDetailField>
                                <ProfileDetailField label="Last session">
                                    {formatAdminUserWhen(user.last_login_at)}
                                </ProfileDetailField>
                                <ProfileDetailField label="Last IP">
                                    <span className="font-mono">{user.last_login_ip ?? '—'}</span>
                                </ProfileDetailField>
                                {creditBased ? (
                                    <ProfileDetailField label="Credits">
                                        <p className="tabular-nums leading-snug">
                                            {creditSummary ? (
                                                <>
                                                    {nf.format(creditSummary.credits_used)} used ·{' '}
                                                    {nf.format(creditSummary.remaining_credits)} left
                                                </>
                                            ) : '—'}
                                        </p>
                                        <p className="mt-1 text-(length:--dashboard-font-small) font-normal text-(--dashboard-muted)">
                                            Plan allowance {creditSummary ? nf.format(creditSummary.plan_credits) : '—'}
                                        </p>
                                    </ProfileDetailField>
                                ) : null}
                            </div>
                        </div>
                    </AdminPageSection>

                    {creditBased ? (
                    <AdminPageSection
                        delay={0.1}
                        title="Credit adjustments"
                        description="Updates the stored remaining balance for this account."
                        icon={Scale}
                    >
                        <div
                            className={cn(
                                'grid w-full gap-4 md:items-stretch md:gap-5',
                                !isSelf && 'md:grid-cols-2',
                            )}
                        >
                            {errors?.amount ? (
                                <p className="text-(length:--dashboard-font-small) text-destructive md:col-span-2">
                                    {errors.amount}
                                </p>
                            ) : null}
                            <form
                                className="flex h-full min-h-0 flex-col rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-bg) p-(--dashboard-gap-card)"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setCreditSubmitting('add');
                                    router.post(
                                        route('admin.users.credits.adjust', user.id),
                                        {
                                            action: 'add',
                                            amount: Number(addAmount),
                                            reason: addReason || null,
                                        },
                                        {
                                            preserveScroll: true,
                                            onFinish: () => setCreditSubmitting(null),
                                            onSuccess: () => {
                                                setAddAmount('');
                                                setAddReason('');
                                            },
                                        },
                                    );
                                }}
                            >
                                <SectionHeader
                                    className="mb-4"
                                    title="Add credits"
                                    description="Increase balance for refunds, promos, or manual grants."
                                />
                                <div className="flex flex-1 flex-col gap-3">
                                    <div>
                                        <Label htmlFor="add-amt">Amount</Label>
                                        <Input
                                            id="add-amt"
                                            type="number"
                                            min={1}
                                            value={addAmount}
                                            onChange={(e) => setAddAmount(e.target.value)}
                                            className="mt-1.5 border-(--dashboard-border) bg-(--dashboard-card)"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="add-reason">Reason (optional)</Label>
                                        <Input
                                            id="add-reason"
                                            value={addReason}
                                            onChange={(e) => setAddReason(e.target.value)}
                                            className="mt-1.5 border-(--dashboard-border) bg-(--dashboard-card)"
                                        />
                                    </div>
                                    <div className="mt-auto pt-1">
                                        <Button
                                            type="submit"
                                            className="w-full"
                                            disabled={creditSubmitting === 'add'}
                                        >
                                            Add credits
                                        </Button>
                                    </div>
                                </div>
                            </form>
                            {!isSelf ? (
                                <form
                                    className="flex h-full min-h-0 flex-col rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-bg) p-(--dashboard-gap-card)"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        setCreditSubmitting('remove');
                                        router.post(
                                            route('admin.users.credits.adjust', user.id),
                                            {
                                                action: 'remove',
                                                amount: Number(removeAmount),
                                                reason: removeReason || null,
                                            },
                                            {
                                                preserveScroll: true,
                                                onFinish: () => setCreditSubmitting(null),
                                                onSuccess: () => {
                                                    setRemoveAmount('');
                                                    setRemoveReason('');
                                                },
                                            },
                                        );
                                    }}
                                >
                                    <SectionHeader
                                        className="mb-4"
                                        title="Remove credits"
                                        description="Decrease balance for corrections or policy holds."
                                    />
                                    <div className="flex flex-1 flex-col gap-3">
                                        <div>
                                            <Label htmlFor="rm-amt">Amount</Label>
                                            <Input
                                                id="rm-amt"
                                                type="number"
                                                min={1}
                                                value={removeAmount}
                                                onChange={(e) => setRemoveAmount(e.target.value)}
                                                className="mt-1.5 border-(--dashboard-border) bg-(--dashboard-card)"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="rm-reason">Reason (optional)</Label>
                                            <Input
                                                id="rm-reason"
                                                value={removeReason}
                                                onChange={(e) => setRemoveReason(e.target.value)}
                                                className="mt-1.5 border-(--dashboard-border) bg-(--dashboard-card)"
                                            />
                                        </div>
                                        <div className="mt-auto pt-1">
                                            <Button
                                                type="submit"
                                                variant="outline"
                                                className="w-full"
                                                disabled={creditSubmitting === 'remove'}
                                            >
                                                Remove credits
                                            </Button>
                                        </div>
                                    </div>
                                </form>
                            ) : null}
                        </div>
                    </AdminPageSection>
                    ) : null}

                    {creditBased && creditTransactions.length > 0 ? (
                        <AdminPageSection
                            delay={0.12}
                            title="Credit history"
                            description="Recent credit additions and deductions for this account."
                            icon={Coins}
                        >
                            <ul className="divide-y divide-(--dashboard-border)">
                                {creditTransactions.map((tx) => (
                                    <li key={tx.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)">
                                                {tx.description || tx.entryType}
                                            </p>
                                            <p className="mt-0.5 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                                {tx.createdAt}
                                            </p>
                                        </div>
                                        <span
                                            className={cn(
                                                'shrink-0 font-mono text-(length:--dashboard-font-small) font-semibold tabular-nums',
                                                tx.type === 'credit'
                                                    ? 'text-(--dashboard-success)'
                                                    : 'text-(--dashboard-danger)',
                                            )}
                                        >
                                            {tx.type === 'credit' ? '+' : '−'}{nf.format(tx.creditAmount)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </AdminPageSection>
                    ) : null}
                </motion.section>

                <aside className="space-y-(--dashboard-gap-section) lg:col-span-4">
                    <AdminPageSection
                        delay={0.09}
                        title="Record"
                        description="Key timestamps for support and audits."
                    >
                        <dl className="space-y-4 text-(length:--dashboard-font-small)">
                            <div className="flex flex-col gap-1 border-b border-(--dashboard-border) pb-4 last:border-0 last:pb-0">
                                <dt className="font-medium text-(--dashboard-muted)">Joined</dt>
                                <dd className="text-(length:--dashboard-font-p) font-semibold text-(--dashboard-text)">
                                    {formatAdminUserWhen(user.created_at)}
                                </dd>
                            </div>
                            <div className="flex flex-col gap-1 border-b border-(--dashboard-border) pb-4 last:border-0 last:pb-0">
                                <dt className="font-medium text-(--dashboard-muted)">Last login</dt>
                                <dd className="text-(length:--dashboard-font-p) font-semibold text-(--dashboard-text)">
                                    {formatAdminUserWhen(user.last_login_at)}
                                </dd>
                            </div>
                            <div className="flex flex-col gap-1">
                                <dt className="font-medium text-(--dashboard-muted)">User ID</dt>
                                <dd className="font-mono text-(length:--dashboard-font-p) font-semibold text-(--dashboard-text)">
                                    {user.id}
                                </dd>
                            </div>
                        </dl>
                    </AdminPageSection>

                    {creditBased ? (
                        <AdminPageSection
                            delay={0.11}
                            title="Credit packages"
                            description="Allowances and balances from active subscriptions."
                            icon={Package}
                        >
                            {hasPackages ? (
                                <ul className="space-y-3">
                                    {creditPackages.map((pkg) => {
                                        const pct = pkg.planCredits > 0
                                            ? Math.round((pkg.credits / pkg.planCredits) * 100)
                                            : 0;
                                        return (
                                            <li
                                                key={pkg.id}
                                                className="rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-bg) p-3.5"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="truncate text-(length:--dashboard-font-small) font-semibold text-(--dashboard-text)">
                                                        {pkg.planName}
                                                    </span>
                                                    <span className="shrink-0 font-mono text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                                        {nf.format(pkg.credits)} / {nf.format(pkg.planCredits)}
                                                    </span>
                                                </div>
                                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-(--dashboard-border)">
                                                    <div
                                                        className="h-full rounded-full bg-(--dashboard-primary)"
                                                        style={{ width: `${pct}%` }}
                                                    />
                                                </div>
                                                <p className="mt-1.5 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                                    {pkg.planType} · expires {pkg.expiresAt}
                                                </p>
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <EmptyState
                                    icon={Package}
                                    title="No credit packages"
                                    description="When billing is connected, purchased packages and renewals appear in this list."
                                />
                            )}
                        </AdminPageSection>
                    ) : null}
                </aside>
            </div>
        </AdminPageShell>
    );
}
