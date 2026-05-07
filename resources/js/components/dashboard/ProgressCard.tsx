import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export function ProgressCard({
    label,
    valueLabel,
    percent,
    className,
}: {
    label: string;
    valueLabel: string;
    percent: number;
    className?: string;
}) {
    const p = Math.min(100, Math.max(0, percent));
    return (
        <Card
            className={cn(
                'border-[var(--dashboard-border)] bg-[var(--dashboard-card)] p-[var(--dashboard-gap-card)] shadow-[var(--dashboard-card-shadow)]',
                className,
            )}
        >
            <CardContent className="p-0">
                <div className="flex items-center justify-between gap-2 text-[length:var(--dashboard-font-small)]">
                    <span className="truncate font-medium text-[var(--dashboard-text)]">
                        {label}
                    </span>
                    <span className="shrink-0 text-[var(--dashboard-muted)]">
                        {valueLabel}
                    </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--dashboard-muted)]/20">
                    <motion.div
                        className="h-full rounded-full bg-[var(--dashboard-primary)]"
                        initial={{ width: 0 }}
                        animate={{ width: `${p}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
