import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export const adminDashboardCardClass =
    'overflow-hidden rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) shadow-(--dashboard-card-shadow)';

/** Stat tiles: compact below `lg`; in a merged metrics row they stretch with the grid on large screens. */
export const adminDashboardMetricTileClass = cn(
    adminDashboardCardClass,
    'flex min-h-0 w-full min-w-0 flex-col self-start p-(--dashboard-gap-card) lg:h-full lg:self-stretch',
);

/**
 * Stats + charts in one grid; at most **5** columns on the widest screens (extra tiles wrap).
 */
export const adminCombinedMetricsRowClass = cn(
    'grid min-w-0 auto-rows-auto items-stretch gap-(--dashboard-gap-grid)',
    'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
);

/** Insight-only rows; same **max 5** columns cap as combined metrics. */
export const adminDashboardMetricsRowClass = cn(
    'grid auto-rows-auto items-stretch gap-(--dashboard-gap-grid)',
    'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
);

/** Accent for KPI / insight icon chips (theme CSS variables). */
export type AdminStatAccent = 'primary' | 'info' | 'success' | 'warning' | 'danger';

export const adminStatAccentIconWrap: Record<AdminStatAccent, string> = {
    primary:
        'bg-(--dashboard-primary)/12 text-(--dashboard-primary) ring-1 ring-(--dashboard-primary)/25',
    info: 'bg-(--dashboard-chart-2)/12 text-(--dashboard-chart-2) ring-1 ring-(--dashboard-chart-2)/25',
    success: 'bg-(--dashboard-success)/12 text-(--dashboard-success) ring-1 ring-(--dashboard-success)/25',
    warning: 'bg-(--dashboard-warning)/12 text-(--dashboard-warning) ring-1 ring-(--dashboard-warning)/25',
    danger: 'bg-(--dashboard-danger)/12 text-(--dashboard-danger) ring-1 ring-(--dashboard-danger)/25',
};

export const adminStatIconWrapDefault =
    'bg-(--dashboard-muted-bg)/55 text-(--dashboard-muted) ring-1 ring-(--dashboard-border)';

export type AdminInsightMetricItem = {
    id: string;
    label: string;
    children: ReactNode;
    icon?: LucideIcon;
    accent?: AdminStatAccent;
};

/** Insight chart cards in a row (same chrome as stat cards). */
export function AdminSectionInsightGrid({
    items,
    mergeIntoParentGrid = false,
}: {
    items: readonly AdminInsightMetricItem[];
    mergeIntoParentGrid?: boolean;
}) {
    const multi = items.length > 1;
    const stretchChart = mergeIntoParentGrid || multi;
    const cards = items.map((item) => {
        const Icon = item.icon;
        return (
            <div
                key={item.id}
                className={cn(
                    adminDashboardCardClass,
                    'flex min-h-0 w-full min-w-0 flex-col p-(--dashboard-gap-card)',
                    stretchChart ? 'h-full' : 'self-start',
                )}
            >
                {Icon ? (
                    <div className="relative mb-1.5 shrink-0">
                        <p className="pr-11 text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted)">
                            {item.label}
                        </p>
                        <span
                            className={cn(
                                'absolute top-0 right-0 flex size-8 items-center justify-center rounded-(--dashboard-radius-sm)',
                                item.accent ? adminStatAccentIconWrap[item.accent] : adminStatIconWrapDefault,
                            )}
                            aria-hidden
                        >
                            <Icon className="size-3.5" strokeWidth={2} />
                        </span>
                    </div>
                ) : (
                    <p className="mb-1.5 shrink-0 text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted)">
                        {item.label}
                    </p>
                )}
                <div
                    className={cn(
                        'relative w-full min-w-0',
                        stretchChart && 'flex min-h-0 flex-1 flex-col justify-center',
                    )}
                >
                    {item.children}
                </div>
            </div>
        );
    });

    if (mergeIntoParentGrid) {
        return <>{cards}</>;
    }

    return (
        <div
            className={cn(
                'grid w-full min-w-0 auto-rows-auto gap-(--dashboard-gap-grid)',
                multi ? 'grid-cols-1 items-stretch sm:grid-cols-2' : 'grid-cols-1 items-start',
            )}
        >
            {cards}
        </div>
    );
}

/**
 * Bordered surface for forms or dense content. Optional header; omit title/description/icon for a plain card shell.
 */
export function AdminPageSection({
    title,
    description,
    icon: Icon,
    children,
    className,
    delay = 0,
    density = 'default',
    fillHeight = false,
}: {
    title?: string;
    description?: string;
    icon?: LucideIcon;
    children: ReactNode;
    className?: string;
    delay?: number;
    /** `compact` tightens padding and header chrome for dense forms (e.g. profile). */
    density?: 'default' | 'compact';
    /** Stretch inner layout so the card can match sibling height in a grid row. */
    fillHeight?: boolean;
}) {
    const hasHeader = Boolean(title ?? description ?? Icon);
    const compact = density === 'compact';

    return (
        <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.22 }}
            className={cn(adminDashboardCardClass, fillHeight && 'flex h-full min-h-0 flex-col', className)}
        >
            <div
                className={cn(
                    compact ? 'p-3 sm:p-4' : 'p-(--dashboard-gap-card)',
                    (hasHeader || fillHeight) && 'flex flex-col',
                    hasHeader && (compact ? 'gap-3' : 'gap-(--dashboard-gap-card)'),
                    fillHeight && 'min-h-0 flex-1',
                )}
            >
                {hasHeader ? (
                    <div
                        className={cn(
                            'flex border-b border-(--dashboard-border)',
                            compact ? 'gap-2 pb-3' : 'gap-3 pb-(--dashboard-gap-card)',
                        )}
                    >
                        {Icon ? (
                            <div
                                className={cn(
                                    'flex shrink-0 items-center justify-center rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-bg) text-(--dashboard-muted)',
                                    compact ? 'h-8 w-8' : 'h-9 w-9',
                                )}
                            >
                                <Icon className={compact ? 'size-3.5' : 'h-4 w-4'} strokeWidth={1.75} aria-hidden />
                            </div>
                        ) : null}
                        <div className="min-w-0 flex-1">
                            {title ? (
                                <h2
                                    className={cn(
                                        'font-semibold tracking-tight text-(--dashboard-text)',
                                        compact
                                            ? 'text-(length:--dashboard-font-h6)'
                                            : 'text-(length:--dashboard-font-h5)',
                                    )}
                                >
                                    {title}
                                </h2>
                            ) : null}
                            {description ? (
                                <p
                                    className={cn(
                                        'text-(--dashboard-muted)',
                                        compact
                                            ? 'mt-0.5 max-w-prose text-(length:--dashboard-font-small) leading-snug'
                                            : 'mt-1 max-w-3xl text-(length:--dashboard-font-small) leading-relaxed',
                                    )}
                                >
                                    {description}
                                </p>
                            ) : null}
                        </div>
                    </div>
                ) : null}
                <div
                    className={cn(
                        hasHeader && (compact ? 'pt-3' : 'pt-(--dashboard-gap-card)'),
                        fillHeight && 'flex min-h-0 flex-1 flex-col',
                    )}
                >
                    {children}
                </div>
            </div>
        </motion.section>
    );
}
