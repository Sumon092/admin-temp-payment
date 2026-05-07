import { cn } from '@/lib/utils';
import { type ReactNode } from 'react';

export function SectionHeader({
    title,
    description,
    action,
    className,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'flex flex-wrap items-end justify-between gap-3',
                className,
            )}
        >
            <div>
                <h2 className="text-[length:var(--dashboard-font-h4)] font-semibold tracking-tight text-[var(--dashboard-text)]">
                    {title}
                </h2>
                {description ? (
                    <p className="mt-1 max-w-2xl text-[length:var(--dashboard-font-small)] text-[var(--dashboard-muted)]">
                        {description}
                    </p>
                ) : null}
            </div>
            {action}
        </div>
    );
}
