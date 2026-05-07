import { cn } from '@/lib/utils';
import { type ComponentProps } from 'react';

export function ResponsiveContainer({
    className,
    ...props
}: ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                '',
                className,
            )}
            {...props}
        />
    );
}
