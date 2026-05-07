import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

const statusBadgeVariants = cva(
    'inline-flex items-center rounded-full px-2 py-0.5 text-[length:var(--dashboard-font-small)] font-medium ring-1 ring-inset',
    {
        variants: {
            variant: {
                default:
                    'bg-[var(--dashboard-muted)]/15 text-[var(--dashboard-text)] ring-[var(--dashboard-border)]',
                success:
                    'bg-[var(--dashboard-success)]/15 text-[var(--dashboard-success)] ring-[var(--dashboard-success)]/30',
                warning:
                    'bg-[var(--dashboard-warning)]/15 text-[var(--dashboard-warning)] ring-[var(--dashboard-warning)]/30',
                danger:
                    'bg-[var(--dashboard-danger)]/15 text-[var(--dashboard-danger)] ring-[var(--dashboard-danger)]/30',
                info: 'bg-[var(--dashboard-info)]/15 text-[var(--dashboard-info)] ring-[var(--dashboard-info)]/30',
                neutral:
                    'bg-[var(--dashboard-surface)] text-[var(--dashboard-muted)] ring-[var(--dashboard-border)]',
            },
        },
        defaultVariants: { variant: 'default' },
    },
);

export function StatusBadge({
    className,
    variant,
    ...props
}: ComponentProps<'span'> & VariantProps<typeof statusBadgeVariants>) {
    return (
        <span
            className={cn(statusBadgeVariants({ variant }), className)}
            {...props}
        />
    );
}
