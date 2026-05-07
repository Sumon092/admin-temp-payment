import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
}: {
    icon?: LucideIcon;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center rounded-[var(--dashboard-radius-card)] border border-dashed border-[var(--dashboard-border)] bg-[var(--dashboard-surface)]/60 px-6 py-12 text-center',
                className,
            )}
        >
            {Icon ? (
                <Icon
                    className="mb-3 size-10 text-[var(--dashboard-muted)]"
                    aria-hidden
                />
            ) : null}
            <p className="text-[length:var(--dashboard-font-h5)] font-medium text-[var(--dashboard-text)]">
                {title}
            </p>
            {description ? (
                <p className="mt-1 max-w-sm text-[length:var(--dashboard-font-small)] text-[var(--dashboard-muted)]">
                    {description}
                </p>
            ) : null}
            {action ? <div className="mt-4">{action}</div> : null}
        </div>
    );
}
