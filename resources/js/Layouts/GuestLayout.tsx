import { ThemeSwitcher } from '@/components/layout/ThemeSwitcher';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { type PropsWithChildren } from 'react';

export default function GuestLayout({ children }: PropsWithChildren) {
    return (
        <div className="relative min-h-screen overflow-hidden bg-[var(--dashboard-bg)] text-[var(--dashboard-text)]">
            <div
                className="pointer-events-none absolute inset-0 opacity-50"
                style={{
                    background:
                        'radial-gradient(1200px 600px at 10% -10%, var(--dashboard-primary), transparent 60%), radial-gradient(900px 500px at 100% 0%, var(--dashboard-accent), transparent 55%)',
                }}
            />
            <div className="relative mx-auto flex min-h-screen w-full max-w-lg flex-col px-4 py-10 sm:justify-center sm:py-12">
                <div className="mb-6 flex items-center justify-between gap-3">
                    <Link
                        href="/"
                        className="text-lg font-semibold tracking-tight text-[var(--dashboard-text)]"
                    >
                        {import.meta.env.VITE_APP_NAME ?? 'Admin'}
                    </Link>
                    <ThemeSwitcher />
                </div>
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="w-full"
                >
                    <Card
                        className={cn(
                            'border-[var(--dashboard-border)] bg-[var(--dashboard-card)]/95 p-6 shadow-[var(--dashboard-card-shadow)] backdrop-blur-sm sm:p-8',
                        )}
                    >
                        {children}
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
