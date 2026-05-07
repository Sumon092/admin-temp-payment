import { cn } from '@/lib/utils';
import type { BreadcrumbItem } from '@/components/layout/Breadcrumbs';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { type ReactNode } from 'react';

export function PageHeader({
    title,
    description,
    breadcrumbs,
    actions,
    className,
    descriptionClassName,
}: {
    title: string;
    description?: string;
    breadcrumbs?: BreadcrumbItem[];
    actions?: ReactNode;
    className?: string;
    /** Merged with default description styles; use e.g. `max-w-none` for full-width intro copy. */
    descriptionClassName?: string;
}) {
    return (
        <div className={cn('space-y-2', className)}>
            {breadcrumbs && breadcrumbs.length > 0 ? (
                <Breadcrumbs items={breadcrumbs} />
            ) : null}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <h1 className="text-[length:var(--dashboard-font-h2)] font-semibold tracking-tight">
                        {title}
                    </h1>
                    {description ? (
                        <p
                            className={cn(
                                'mt-1 max-w-2xl text-[length:var(--dashboard-font-p)] text-[var(--dashboard-muted)]',
                                descriptionClassName,
                            )}
                        >
                            {description}
                        </p>
                    ) : null}
                </div>
                {actions}
            </div>
        </div>
    );
}
