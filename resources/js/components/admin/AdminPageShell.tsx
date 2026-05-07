import {
    AdminSectionInsightGrid,
    adminCombinedMetricsRowClass,
    adminDashboardCardClass,
    adminDashboardMetricTileClass,
    adminDashboardMetricsRowClass,
    adminStatAccentIconWrap,
    adminStatIconWrapDefault,
    type AdminInsightMetricItem,
    type AdminStatAccent,
} from '@/components/admin/AdminPageSection';
import type { BreadcrumbItem } from '@/components/layout/Breadcrumbs';
import { ResponsiveContainer } from '@/components/ui/ResponsiveContainer';
import AdminLayout from '@/layouts/AdminLayout';
import { cn } from '@/lib/utils';
import { userIsAdmin } from '@/lib/auth-role';
import type { User } from '@/types';
import { Head } from '@inertiajs/react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

/** Single metric tile for `AdminStatGrid` (finance-style cards). */
export type AdminStatItem = {
    label: string;
    value: string;
    /** Footer line, e.g. comparison or scope (shown like “Last month …” in reference layouts). */
    hint?: string;
    icon?: LucideIcon;
    /** Optional change pill with direction (demo or live). */
    trend?: { direction: 'up' | 'down'; text: string };
    /** Theme accent for the icon chip (no side rail). */
    accent?: AdminStatAccent;
};

/**
 * @param authUser When set to a non-admin, the home crumb targets `overview.index`.
 * Omit for admin-only pages (defaults to admin home).
 */
export function adminBreadcrumbs(
    current: string,
    authUser?: Pick<User, 'role' | 'is_admin'> | null,
): BreadcrumbItem[] {
    if (authUser && !userIsAdmin(authUser)) {
        return [
            { label: 'Overview', href: route('overview.index') },
            { label: current },
        ];
    }

    return [
        { label: 'Admin', href: route('admin.dashboard') },
        { label: current },
    ];
}

export function AdminPageShell({
    title,
    breadcrumbs,
    children,
    containerClassName,
}: {
    title: string;
    breadcrumbs: BreadcrumbItem[];
    children: ReactNode;
    /** Merged with default vertical rhythm (e.g. `max-w-3xl space-y-4` for dense pages). */
    containerClassName?: string;
}) {
    return (
        <AdminLayout title={title} breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <ResponsiveContainer
                className={cn('space-y-(--dashboard-gap-section)', containerClassName)}
            >
                {children}
            </ResponsiveContainer>
        </AdminLayout>
    );
}

export type { AdminInsightMetricItem, AdminStatAccent };

/** Stats + charts: stacked / 2-col below `lg`, one shared auto-fit grid on large screens. */
export function AdminMetricsRow({
    stats,
    insightItems,
    delay = 0,
    className,
    /** Extra grid cells after `stats`, same parent grid (e.g. rich metric tiles). */
    appendTiles,
}: {
    stats: AdminStatItem[];
    insightItems: readonly AdminInsightMetricItem[];
    delay?: number;
    className?: string;
    appendTiles?: ReactNode;
}) {
    return (
        <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.22 }}
            className={cn(adminCombinedMetricsRowClass, className)}
        >
            <AdminStatGrid mergeIntoParentGrid stats={stats} />
            {appendTiles}
            <AdminSectionInsightGrid mergeIntoParentGrid items={insightItems} />
        </motion.section>
    );
}

/** Chart-only row using the same grid chrome as `AdminMetricsRow` (forms, profile). */
export function AdminInsightsMetricsRow({
    items,
    delay = 0,
    className,
}: {
    items: readonly AdminInsightMetricItem[];
    delay?: number;
    className?: string;
}) {
    return (
        <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.22 }}
            className={cn(adminDashboardMetricsRowClass, className)}
        >
            <AdminSectionInsightGrid mergeIntoParentGrid items={items} />
        </motion.section>
    );
}

export function AdminStatGrid({
    stats,
    className,
    mergeIntoParentGrid = false,
    /** Equal-width row on medium+ screens (e.g. three KPIs spanning full width). */
    layout = 'default',
}: {
    stats: AdminStatItem[];
    className?: string;
    mergeIntoParentGrid?: boolean;
    layout?: 'default' | 'threeEqual';
}) {
    const standaloneGridClass =
        layout === 'threeEqual'
            ? 'grid w-full min-w-0 grid-cols-1 items-stretch gap-(--dashboard-gap-grid) auto-rows-auto sm:grid-cols-2 lg:grid-cols-3'
            : 'grid grid-cols-1 items-start gap-(--dashboard-gap-grid) auto-rows-auto sm:grid-cols-2 xl:grid-cols-4';

    const mergedStatShellClass = cn(
        adminDashboardCardClass,
        'flex h-full min-h-0 w-full min-w-0 flex-col p-(--dashboard-gap-card)',
    );

    return (
        <div
            className={cn(mergeIntoParentGrid ? 'contents' : standaloneGridClass, className)}
        >
            {stats.map((s, i) => {
                const Icon = s.icon;
                const trendPill = s.trend ? (
                    <span
                        className={cn(
                            'inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
                            s.trend.direction === 'up' &&
                                'bg-(--dashboard-success)/15 text-(--dashboard-success)',
                            s.trend.direction === 'down' &&
                                'bg-(--dashboard-danger)/15 text-(--dashboard-danger)',
                        )}
                    >
                        <span aria-hidden className="select-none">
                            {s.trend.direction === 'up' ? '↗' : '↘'}
                        </span>
                        {s.trend.text}
                    </span>
                ) : null;

                return (
                    <motion.div
                        key={`${s.label}-${i}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.02, duration: 0.18 }}
                        className={mergeIntoParentGrid ? mergedStatShellClass : adminDashboardMetricTileClass}
                    >
                        {mergeIntoParentGrid ? (
                            <>
                                <div className="relative mb-1.5 shrink-0">
                                    <p className="pr-11 text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted)">
                                        {s.label}
                                    </p>
                                    {Icon ? (
                                        <span
                                            className={cn(
                                                'absolute top-0 right-0 flex size-8 items-center justify-center rounded-(--dashboard-radius-sm)',
                                                s.accent
                                                    ? adminStatAccentIconWrap[s.accent]
                                                    : adminStatIconWrapDefault,
                                            )}
                                            aria-hidden
                                        >
                                            <Icon className="size-3.5" strokeWidth={2} />
                                        </span>
                                    ) : null}
                                </div>
                                <div className="flex min-h-0 flex-1 flex-col justify-start">
                                    <div className="flex min-h-0 flex-col gap-1">
                                        <p className="text-2xl font-semibold tabular-nums tracking-tight text-(--dashboard-text) sm:text-[1.65rem] sm:leading-tight">
                                            {s.value}
                                        </p>
                                        {s.trend || s.hint ? (
                                            <div className="flex min-w-0 flex-col gap-1">
                                                {trendPill ? <div className="flex flex-wrap">{trendPill}</div> : null}
                                                {s.hint ? (
                                                    <p className="line-clamp-1 text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                                        {s.hint}
                                                    </p>
                                                ) : null}
                                            </div>
                                        ) : null}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex min-h-0 min-w-0 flex-1 flex-row items-start justify-between gap-3 sm:gap-4">
                                <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-1">
                                    <p className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wider text-(--dashboard-muted)">
                                        {s.label}
                                    </p>
                                    <p className="text-[clamp(1.35rem,2.6vw,1.85rem)] font-semibold tabular-nums leading-[1.15] tracking-tight text-(--dashboard-text)">
                                        {s.value}
                                    </p>
                                    {s.trend ? (
                                        <div className="mt-1 flex items-center gap-2">{trendPill}</div>
                                    ) : null}
                                    {s.hint ? (
                                        <p className="mt-2 border-t border-(--dashboard-border) pt-2 text-(length:--dashboard-font-small) leading-relaxed text-(--dashboard-muted)">
                                            {s.hint}
                                        </p>
                                    ) : null}
                                </div>
                                {Icon ? (
                                    <span
                                        className={cn(
                                            'flex size-10 shrink-0 items-center justify-center rounded-(--dashboard-radius-sm)',
                                            s.accent
                                                ? adminStatAccentIconWrap[s.accent]
                                                : adminStatIconWrapDefault,
                                        )}
                                        aria-hidden
                                    >
                                        <Icon className="size-4" strokeWidth={2} />
                                    </span>
                                ) : null}
                            </div>
                        )}
                    </motion.div>
                );
            })}
        </div>
    );
}

/** Toolbar row: primary + secondary actions using dashboard chrome (theme-aware). */
export function AdminToolbar({ children }: { children: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
    );
}

export function adminToolbarButtonClass(emphasis: 'primary' | 'muted' = 'muted') {
    return cn(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-(--dashboard-radius-sm) border px-4 py-2.5 text-(length:--dashboard-font-button) font-semibold transition-colors',
        emphasis === 'primary'
            ? 'border-(--dashboard-primary) bg-(--dashboard-primary) text-(--dashboard-sidebar-active-fg) hover:opacity-90'
            : 'border-(--dashboard-border) bg-(--dashboard-card) text-(--dashboard-muted) hover:bg-(--dashboard-muted-bg) hover:text-(--dashboard-text)',
    );
}
