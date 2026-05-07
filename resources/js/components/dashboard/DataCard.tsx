import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

export function DataCard({
    title,
    icon: Icon,
    children,
    className,
}: {
    title: string;
    icon?: LucideIcon;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.2 }}>
            <Card
                className={cn(
                    'border-[var(--dashboard-border)] bg-[var(--dashboard-card)] shadow-[var(--dashboard-card-shadow)]',
                    className,
                )}
            >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-[length:var(--dashboard-font-card-title)]">
                        {title}
                    </CardTitle>
                    {Icon ? (
                        <Icon
                            className="size-5 text-[var(--dashboard-muted)]"
                            aria-hidden
                        />
                    ) : null}
                </CardHeader>
                <CardContent>{children}</CardContent>
            </Card>
        </motion.div>
    );
}
