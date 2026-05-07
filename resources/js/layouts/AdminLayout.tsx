import type { BreadcrumbItem } from '@/components/layout/Breadcrumbs';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ImpersonationBanner } from '@/components/layout/ImpersonationBanner';
import { Sidebar, useSidebarCollapsed } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { type PropsWithChildren, useCallback, useRef, useState } from 'react';

export default function AdminLayout({
    title,
    breadcrumbs,
    children,
}: PropsWithChildren<{
    title: string;
    breadcrumbs?: BreadcrumbItem[];
}>) {
    const [collapsed, toggleCollapsed] = useSidebarCollapsed();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [mainScrollTop, setMainScrollTop] = useState(0);

    const onMainScroll = useCallback(() => {
        const el = scrollRef.current;
        setMainScrollTop(el?.scrollTop ?? 0);
    }, []);

    return (
        <div className="admin-dashboard-root flex h-svh min-h-0 overflow-hidden bg-(--dashboard-bg) text-(--dashboard-text)">
            <div className="hidden h-full shrink-0 lg:flex">
                <Sidebar
                    collapsed={collapsed}
                    onToggleCollapsed={toggleCollapsed}
                />
            </div>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-(--dashboard-surface)">
                <div
                    ref={scrollRef}
                    onScroll={onMainScroll}
                    className="scrollbar-none flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain"
                >
                    <Topbar title={title} scrollTop={mainScrollTop} />
                    <ImpersonationBanner />
                    <motion.main
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className={cn(
                            /* Avoid min-h-0 here: flex-1 + min-h-0 caps main at viewport while content overflows,
                             * so bottom padding does not sit after the last block when scrolling. */
                            'flex flex-1 flex-col gap-(--dashboard-gap-page-block) px-(--dashboard-gap-page-inline)',
                            'pt-(--dashboard-gap-page-block)',
                            'bg-(--dashboard-canvas)',
                        )}
                        style={{
                            paddingBottom:
                                'calc(var(--dashboard-gap-page-block) + env(safe-area-inset-bottom, 0px))',
                        }}
                    >
                        {breadcrumbs && breadcrumbs.length > 0 ? (
                            <Breadcrumbs items={breadcrumbs} />
                        ) : null}
                        {children}
                    </motion.main>
                </div>
            </div>
        </div>
    );
}
