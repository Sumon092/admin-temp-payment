import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

export function FeatureCard({
    title,
    description,
    icon: Icon,
    children,
    className,
}: {
    title: string;
    description?: string;
    icon?: LucideIcon;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <Card
            className={cn(
                'border-[var(--dashboard-border)] bg-gradient-to-br from-[var(--dashboard-card)] to-[var(--dashboard-surface)] shadow-[var(--dashboard-card-shadow)]',
                className,
            )}
        >
            <CardHeader>
                <div className="flex items-start gap-3">
                    {Icon ? (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--dashboard-radius-lg)] bg-[var(--dashboard-primary)]/12 text-[var(--dashboard-primary)]">
                            <Icon className="size-5" aria-hidden />
                        </span>
                    ) : null}
                    <div>
                        <CardTitle className="text-[length:var(--dashboard-font-card-title)]">
                            {title}
                        </CardTitle>
                        {description ? (
                            <CardDescription>{description}</CardDescription>
                        ) : null}
                    </div>
                </div>
            </CardHeader>
            {children ? <CardContent>{children}</CardContent> : null}
        </Card>
    );
}
