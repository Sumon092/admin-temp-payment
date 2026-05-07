import { cn } from '@/lib/utils';
import { type PropsWithChildren } from 'react';

export function DashboardGrid({
    children,
    className,
}: PropsWithChildren<{ className?: string }>) {
    return (
        <div
            className={cn(
                'grid gap-[var(--dashboard-gap-grid)] sm:grid-cols-2 xl:grid-cols-4',
                className,
            )}
        >
            {children}
        </div>
    );
}
