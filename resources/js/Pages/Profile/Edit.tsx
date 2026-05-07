import { AdminPageSection, adminDashboardCardClass } from '@/components/admin/AdminPageSection';
import { AdminPageShell, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { adminUserInitials } from '@/components/admin/admin-user-badges';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { avatarDisplaySrc } from '@/lib/avatar-display';
import { userIsAdmin } from '@/lib/auth-role';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Lock, UserRound } from 'lucide-react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    const { auth } = usePage<PageProps<{ mustVerifyEmail: boolean; status?: string }>>().props;
    const user = auth.user;
    const verified = Boolean(user.email_verified_at);
    const headerAvatarSrc = avatarDisplaySrc(user.avatar, user.updated_at);

    return (
        <AdminPageShell
            title="Profile"
            breadcrumbs={adminBreadcrumbs('Profile', user)}
            containerClassName="w-full max-w-none space-y-4"
        >
            <PageHeader
                className="space-y-1.5"
                title="Your profile"
                description="Identity, password, and account deletion."
                actions={
                    <Link
                        href={userIsAdmin(user) ? route('admin.dashboard') : route('overview.index')}
                        className={cn(
                            buttonVariants({ variant: 'outline', size: 'sm' }),
                            'border-(--dashboard-border) text-(--dashboard-text)',
                        )}
                    >
                        <LayoutDashboard className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
                        Dashboard
                    </Link>
                }
            />

            <motion.section
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.03, duration: 0.18 }}
                className={cn(adminDashboardCardClass)}
            >
                <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
                    <Avatar className="size-10 shrink-0 ring-1 ring-(--dashboard-border) ring-offset-1 ring-offset-(--dashboard-card)">
                        {headerAvatarSrc ? (
                            <AvatarImage
                                key={headerAvatarSrc}
                                src={headerAvatarSrc}
                                alt=""
                                className="object-cover"
                            />
                        ) : null}
                        <AvatarFallback className="bg-(--dashboard-primary) text-(length:--dashboard-font-small) font-semibold text-(--dashboard-sidebar-active-fg)">
                            {adminUserInitials(user.name)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                            <p className="text-(length:--dashboard-font-h5) font-semibold tracking-tight text-(--dashboard-text)">
                                {user.name}
                            </p>
                            <StatusBadge variant={verified ? 'success' : 'warning'} className="text-xs">
                                {verified ? 'Verified' : 'Pending'}
                            </StatusBadge>
                        </div>
                        <p className="mt-0.5 break-all text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                            {user.email}
                        </p>
                    </div>
                </div>
                <div className="border-t border-(--dashboard-border) px-3 py-2 text-(length:--dashboard-font-small) tabular-nums text-(--dashboard-muted) sm:px-4">
                    <span className="font-medium text-(--dashboard-text)">Account ID</span> #{user.id}
                </div>
            </motion.section>

            <div className="grid min-w-0 gap-3 md:grid-cols-2 md:items-stretch">
                <AdminPageSection
                    delay={0.04}
                    density="compact"
                    fillHeight
                    title="Profile"
                    description="Photo, name, and email for this session."
                    icon={UserRound}
                >
                    <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} />
                </AdminPageSection>

                <AdminPageSection
                    delay={0.05}
                    density="compact"
                    fillHeight
                    title="Password"
                    description="Update your sign-in secret."
                    icon={Lock}
                >
                    <UpdatePasswordForm />
                </AdminPageSection>
            </div>

            <motion.section
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06, duration: 0.18 }}
                className={cn(
                    adminDashboardCardClass,
                    'border-(--dashboard-danger)/25 bg-(--dashboard-danger)/5',
                )}
            >
                <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
                    <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-(length:--dashboard-font-h6) font-semibold text-(--dashboard-text)">
                            Delete account
                        </p>
                        <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                            Permanent removal — you will confirm with your password in the dialog.
                        </p>
                    </div>
                    <DeleteUserForm className="shrink-0 sm:pl-2" />
                </div>
            </motion.section>
        </AdminPageShell>
    );
}
