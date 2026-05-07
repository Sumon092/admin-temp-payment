import { AdminPageSection } from '@/components/admin/AdminPageSection';
import { AdminMetricsRow, AdminPageShell, type AdminStatItem } from '@/components/admin/AdminPageShell';
import {
    adminUserInitials,
    formatAdminUserDateShort,
    RoleBadge,
    StatusPill,
    TypeBadge,
} from '@/components/admin/admin-user-badges';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button, buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { AdminUserDetailPageProps } from '@/types/admin';
import { Link, useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Coins, CreditCard, Save, UserPen, X, Zap } from 'lucide-react';
import { useMemo } from 'react';

const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

const inputClass =
    'mt-1 h-9 min-h-9 w-full rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-surface) px-3 text-(length:--dashboard-font-small) text-(--dashboard-text) outline-none focus-visible:border-(--dashboard-primary) focus-visible:ring-2 focus-visible:ring-(--dashboard-primary)/25';

export default function AdminUserEdit({ user, subscriptionCount }: AdminUserDetailPageProps) {
    const { auth, creditBased = false } = usePage<AdminUserDetailPageProps>().props;
    const currentUserId = auth.user?.id ?? 0;
    const isSelf = user.id === currentUserId;

    const form = useForm({
        name: user.name,
        email: user.email,
        handle: user.username ?? '',
        role: user.role,
        is_active: user.is_active,
        plan_credits: user.plan_credits,
        credits: user.remaining_credits,
        credits_used: user.credits_used,
        password: '',
        password_confirmation: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => {
            let out: Record<string, unknown> = { ...data };
            if (!creditBased) {
                delete out.plan_credits;
                delete out.credits;
                delete out.credits_used;
            }
            if (!String((out.password as string) ?? '').trim()) {
                const { password: _pw, password_confirmation: _pc, ...rest } = out;
                out = rest;
            }
            return out;
        });
        form.patch(route('admin.users.update', user.id), {
            preserveScroll: true,
            onSuccess: () => {
                form.setData({ ...form.data, password: '', password_confirmation: '' });
            },
        });
    };

    const detailStats: AdminStatItem[] = useMemo(() => {
        const items: AdminStatItem[] = [
            ...(creditBased
                ? [
                      {
                          label: 'Credits remaining',
                          value: nf.format(user.remaining_credits),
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
    }, [creditBased, user.remaining_credits, user.created_at, user.last_login_at, subscriptionCount]);

    return (
        <AdminPageShell
            title={`Edit · ${user.name}`}
            breadcrumbs={[
                { label: 'Admin', href: route('admin.dashboard') },
                { label: 'Users', href: route('admin.users.index') },
                { label: user.name, href: route('admin.users.show', user.id) },
                { label: 'Edit' },
            ]}
        >
            <PageHeader
                title={`Edit ${user.name}`}
                description="Update identity, access, balances, and optional password. The stat row reflects the last saved record."
                actions={
                    <div className="flex flex-wrap items-center justify-end gap-2">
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
                            href={route('admin.users.show', user.id)}
                            className={cn(
                                buttonVariants({ variant: 'outline', size: 'default' }),
                                'border-(--dashboard-border)',
                            )}
                        >
                            View profile
                        </Link>
                        <Link
                            href={route('admin.users.show', user.id)}
                            className={cn(
                                buttonVariants({ variant: 'outline', size: 'default' }),
                                'border-(--dashboard-border) gap-2',
                            )}
                        >
                            <X className="size-4 shrink-0" strokeWidth={2} />
                            Cancel
                        </Link>
                        <Button
                            type="submit"
                            form="admin-user-edit-form"
                            disabled={form.processing}
                            className="gap-2"
                        >
                            <Save className="size-4 shrink-0" strokeWidth={2} />
                            Save changes
                        </Button>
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
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 }}
                    className="space-y-(--dashboard-gap-section) lg:col-span-8"
                >
                    <AdminPageSection
                        delay={0.08}
                        title="Account & credentials"
                        description="Structured sections keep long forms scannable on wide screens."
                        icon={UserPen}
                    >
                        <form id="admin-user-edit-form" onSubmit={submit} className="space-y-8">
                            <div className="max-w-3xl space-y-6">
                                <SectionHeader
                                    title="Identity"
                                    description="How this user appears in the product and on invoices."
                                />
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <Label htmlFor="name">Full name</Label>
                                    <Input
                                        id="name"
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        className={inputClass}
                                    />
                                        {form.errors.name ? (
                                            <p className="mt-1 text-xs text-destructive">{form.errors.name}</p>
                                        ) : null}
                                    </div>
                                    <div>
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={form.data.email}
                                            onChange={(e) => form.setData('email', e.target.value)}
                                            className={inputClass}
                                        />
                                        {form.errors.email ? (
                                            <p className="mt-1 text-xs text-destructive">{form.errors.email}</p>
                                        ) : null}
                                    </div>
                                    <div>
                                        <Label htmlFor="handle">Username</Label>
                                        <Input
                                            id="handle"
                                            value={form.data.handle}
                                            onChange={(e) => form.setData('handle', e.target.value)}
                                            placeholder="without @"
                                            className={cn(inputClass, 'font-mono')}
                                        />
                                        {form.errors.handle ? (
                                            <p className="mt-1 text-xs text-destructive">{form.errors.handle}</p>
                                        ) : null}
                                    </div>
                                </div>

                                <SectionHeader
                                    title="Access"
                                    description="Role and account state control admin capabilities and sign-in."
                                />
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <Label>Role</Label>
                                        <Select
                                            value={form.data.role}
                                            onValueChange={(v) =>
                                                v != null && form.setData('role', v as 'admin' | 'user')
                                            }
                                        >
                                            <SelectTrigger className={cn(inputClass, 'mt-1 flex w-full')}>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="user">User</SelectItem>
                                                <SelectItem value="admin">Admin</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {!isSelf ? (
                                        <div>
                                            <Label>Status</Label>
                                            <Select
                                                value={form.data.is_active ? 'active' : 'inactive'}
                                                onValueChange={(v) => form.setData('is_active', v === 'active')}
                                            >
                                                <SelectTrigger className={cn(inputClass, 'mt-1 flex w-full')}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="active">Active</SelectItem>
                                                    <SelectItem value="inactive">Inactive</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    ) : null}
                                </div>

                                {creditBased ? (
                                    <>
                                        <SectionHeader
                                            title="Credits & plan"
                                            description="The summary row updates after a successful save."
                                        />
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <Label htmlFor="plan_credits">Plan credits</Label>
                                                <Input
                                                    id="plan_credits"
                                                    type="number"
                                                    min={0}
                                                    value={form.data.plan_credits}
                                                    onChange={(e) =>
                                                        form.setData('plan_credits', Number(e.target.value))
                                                    }
                                                    className={cn(inputClass, 'font-mono')}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="credits">Remaining credits</Label>
                                                <Input
                                                    id="credits"
                                                    type="number"
                                                    min={0}
                                                    value={form.data.credits}
                                                    onChange={(e) =>
                                                        form.setData('credits', Number(e.target.value))
                                                    }
                                                    className={cn(inputClass, 'font-mono')}
                                                />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <Label htmlFor="credits_used">Credits used</Label>
                                                <Input
                                                    id="credits_used"
                                                    type="number"
                                                    min={0}
                                                    value={form.data.credits_used}
                                                    onChange={(e) =>
                                                        form.setData('credits_used', Number(e.target.value))
                                                    }
                                                    className={cn(inputClass, 'font-mono')}
                                                />
                                            </div>
                                        </div>
                                    </>
                                ) : null}

                                <SectionHeader
                                    title="Security (optional)"
                                    description="Leave password fields empty to keep the current credential."
                                />
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <Label htmlFor="password">New password</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            autoComplete="new-password"
                                            value={form.data.password}
                                            onChange={(e) => form.setData('password', e.target.value)}
                                            placeholder="Leave blank to keep current"
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <Label htmlFor="password_confirmation">Confirm password</Label>
                                        <Input
                                            id="password_confirmation"
                                            type="password"
                                            autoComplete="new-password"
                                            value={form.data.password_confirmation}
                                            onChange={(e) =>
                                                form.setData('password_confirmation', e.target.value)
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex max-w-3xl flex-wrap justify-end gap-3 border-t border-(--dashboard-border) pt-6">
                                <Link
                                    href={route('admin.users.show', user.id)}
                                    className={cn(
                                        buttonVariants({ variant: 'outline', size: 'default' }),
                                        'gap-2',
                                    )}
                                >
                                    <X className="size-4 shrink-0" strokeWidth={2} />
                                    Cancel
                                </Link>
                                <Button type="submit" disabled={form.processing} className="gap-2">
                                    <Save className="size-4 shrink-0" strokeWidth={2} />
                                    Update user
                                </Button>
                            </div>
                    </form>
                    </AdminPageSection>
                </motion.div>

                <aside className="lg:col-span-4">
                    <AdminPageSection
                        delay={0.07}
                        title="At a glance"
                        description="Badges reflect the last saved record, not unsaved edits in the form."
                    >
                        <div className="flex flex-col items-center gap-4 text-center sm:items-start sm:text-left">
                            <Avatar className="size-16 shrink-0 ring-2 ring-(--dashboard-border)">
                                {user.avatar ? <AvatarImage src={user.avatar} alt="" /> : null}
                                <AvatarFallback className="bg-(--dashboard-primary) text-sm font-semibold text-(--dashboard-sidebar-active-fg)">
                                    {adminUserInitials(user.name)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                                <p className="text-(length:--dashboard-font-h5) font-semibold tracking-tight text-(--dashboard-text)">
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
                            <p className="text-(length:--dashboard-font-small) leading-relaxed text-(--dashboard-muted)">
                                Use <span className="font-medium text-(--dashboard-text)">Save changes</span> in the
                                header or footer to persist updates.
                            </p>
                        </div>
                    </AdminPageSection>
                </aside>
            </div>
        </AdminPageShell>
    );
}
