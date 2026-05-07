import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { type ReactNode } from 'react';

export function ActivityCard({
    title,
    children,
    className,
}: {
    title: string;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <Card
            className={cn(
                'border-[var(--dashboard-border)] bg-[var(--dashboard-card)] shadow-[var(--dashboard-card-shadow)]',
                className,
            )}
        >
            <CardHeader>
                <CardTitle className="text-[length:var(--dashboard-font-card-title)]">
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <motion.ul
                    className="list-none space-y-3"
                    initial="hidden"
                    animate="show"
                    variants={{
                        hidden: {},
                        show: {
                            transition: { staggerChildren: 0.04 },
                        },
                    }}
                >
                    {children}
                </motion.ul>
            </CardContent>
        </Card>
    );
}
