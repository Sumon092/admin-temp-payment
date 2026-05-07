import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

export type MetricCardProps = {
    title: string;
    subtitle?: string;
    icon?: LucideIcon;
    value?: ReactNode;
    trend?: { label: string; positive?: boolean };
    variant?: 'default' | 'primary' | 'muted';
    action?: ReactNode;
    loading?: boolean;
    empty?: boolean;
    emptyContent?: ReactNode;
    children?: ReactNode;
    className?: string;
};

export function MetricCard({
    title,
    subtitle,
    icon: Icon,
    value,
    trend,
    variant = 'default',
    action,
    loading,
    empty,
    emptyContent,
    children,
    className,
}: MetricCardProps) {
    const ring =
        variant === 'primary'
            ? 'ring-2 ring-[var(--dashboard-primary)]/25'
            : variant === 'muted'
              ? 'ring-1 ring-[var(--dashboard-border)]'
              : 'shadow-[var(--dashboard-card-shadow)] ring-1 ring-[var(--dashboard-border)]';

    return (
        <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        >
            <Card
                className={cn(
                    'border-[var(--dashboard-border)] bg-[var(--dashboard-card)] text-[var(--dashboard-text)]',
                    ring,
                    className,
                )}
            >
                <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-2">
                    <div className="min-w-0">
                        <p className="text-[length:var(--dashboard-font-small)] font-medium text-[var(--dashboard-muted)]">
                            {title}
                        </p>
                        {subtitle ? (
                            <p className="mt-0.5 text-[length:var(--dashboard-font-small)] text-[var(--dashboard-muted)]/80">
                                {subtitle}
                            </p>
                        ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        {Icon ? (
                            <span className="flex size-9 items-center justify-center rounded-[var(--dashboard-radius-md)] bg-[var(--dashboard-primary)]/12 text-[var(--dashboard-primary)]">
                                <Icon className="size-4" aria-hidden />
                            </span>
                        ) : null}
                        {action}
                    </div>
                </CardHeader>
                <CardContent className="space-y-2">
                    {loading ? (
                        <div className="h-8 w-24 animate-pulse rounded-md bg-[var(--dashboard-muted)]/20" />
                    ) : empty ? (
                        emptyContent ?? (
                            <p className="text-[length:var(--dashboard-font-small)] text-[var(--dashboard-muted)]">
                                No data
                            </p>
                        )
                    ) : (
                        <>
                            {value !== undefined ? (
                                <div className="text-[length:var(--dashboard-font-h3)] font-semibold tracking-tight">
                                    {value}
                                </div>
                            ) : null}
                            {trend ? (
                                <p
                                    className={cn(
                                        'text-[length:var(--dashboard-font-small)] font-medium',
                                        trend.positive === false
                                            ? 'text-[var(--dashboard-danger)]'
                                            : 'text-[var(--dashboard-success)]',
                                    )}
                                >
                                    {trend.label}
                                </p>
                            ) : null}
                            {children}
                        </>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    );
}
