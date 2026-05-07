import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

export type ChartCardProps = {
    title: string;
    subtitle?: string;
    icon?: LucideIcon;
    action?: ReactNode;
    loading?: boolean;
    empty?: boolean;
    children?: ReactNode;
    className?: string;
};

export function ChartCard({
    title,
    subtitle,
    icon: Icon,
    action,
    loading,
    empty,
    children,
    className,
}: ChartCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
        >
            <Card
                className={cn(
                    'h-full border-[var(--dashboard-border)] bg-[var(--dashboard-card)] shadow-[var(--dashboard-card-shadow)]',
                    className,
                )}
            >
                <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
                    <div>
                        <CardTitle className="text-[length:var(--dashboard-font-card-title)]">
                            {title}
                        </CardTitle>
                        {subtitle ? (
                            <CardDescription className="text-[var(--dashboard-muted)]">
                                {subtitle}
                            </CardDescription>
                        ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                        {Icon ? (
                            <Icon
                                className="size-5 text-[var(--dashboard-primary)]"
                                aria-hidden
                            />
                        ) : null}
                        {action}
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="h-40 animate-pulse rounded-[var(--dashboard-radius-md)] bg-[var(--dashboard-muted)]/15" />
                    ) : empty ? (
                        <p className="text-sm text-[var(--dashboard-muted)]">
                            No chart data
                        </p>
                    ) : (
                        children
                    )}
                </CardContent>
            </Card>
        </motion.div>
    );
}
