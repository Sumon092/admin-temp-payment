import { sidebarNavigationForRole, type NavItem } from '@/config/navigation.config';
import { userIsAdmin } from '@/lib/auth-role';
import {
    buildMobileNavSweepRows,
    buildNavSweepInclusivePath,
    findActiveMobileNavSweepIndex,
    isNavRouteActive,
} from '@/lib/nav-active';
import { buttonVariants } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { brandingInitialLetter } from '@/lib/branding-initial';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { Menu } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type FlatLink = {
    label: string;
    href: string;
    routeName?: string;
    icon: LucideIcon;
};

function flattenNav(items: NavItem[]): FlatLink[] {
    const out: FlatLink[] = [];
    for (const item of items) {
        if (item.children?.length) {
            for (const c of item.children) {
                const ch = c.routeName ? route(c.routeName) : c.href ?? '#';
                out.push({
                    label: c.label,
                    href: ch,
                    routeName: c.routeName,
                    icon: c.icon,
                });
            }
            continue;
        }
        const href = item.routeName ? route(item.routeName) : item.href ?? '#';
        out.push({
            label: item.label,
            href,
            routeName: item.routeName,
            icon: item.icon,
        });
    }
    return out;
}

export function MobileSidebarTrigger({ className }: { className?: string }) {
    const [open, setOpen] = useState(false);
    const reduceMotion = useReducedMotion();
    const prefersReducedMotion = reduceMotion === true;
    const page = usePage<PageProps>();
    const branding = page.props.branding;
    const isAdmin = userIsAdmin(page.props.auth.user);
    const brandInitial = brandingInitialLetter(branding.app_name);
    const logoAriaLabel = branding.app_name?.trim() || 'Application';
    const navItems = useMemo(
        () => sidebarNavigationForRole(isAdmin),
        [isAdmin],
    );
    const links = useMemo(() => flattenNav(navItems), [navItems]);
    const mobileSweepRows = useMemo(
        () => buildMobileNavSweepRows(navItems),
        [navItems],
    );
    const [sweepTick, setSweepTick] = useState(0);
    const [sweepPath, setSweepPath] = useState<number[] | null>(null);
    const prevActiveSweepRef = useRef<number | null>(null);

    useEffect(() => {
        const activeIdx = findActiveMobileNavSweepIndex(
            page.url,
            mobileSweepRows,
        );
        const prev = prevActiveSweepRef.current;
        if (
            prev !== null &&
            activeIdx !== null &&
            prev !== activeIdx &&
            !prefersReducedMotion
        ) {
            setSweepPath(buildNavSweepInclusivePath(prev, activeIdx));
            setSweepTick((t) => t + 1);
        } else {
            setSweepPath(null);
        }
        prevActiveSweepRef.current = activeIdx;
    }, [page.url, mobileSweepRows, prefersReducedMotion]);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                type="button"
                className={cn(
                    buttonVariants({ variant: 'ghost', size: 'icon' }),
                    'lg:hidden',
                    className,
                )}
                aria-label="Open menu"
            >
                <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
                side="left"
                className="h-full w-[min(100dvw,var(--dashboard-sidebar-max-width))] max-w-[min(100dvw,var(--dashboard-sidebar-max-width))] border-[var(--dashboard-sidebar-edge)] bg-[var(--dashboard-sidebar)] p-0 text-[var(--dashboard-sidebar-text)] sm:max-w-[min(100dvw,var(--dashboard-sidebar-max-width))]"
            >
                <SheetHeader className="border-b border-[var(--dashboard-sidebar-divider)] px-4 py-3">
                    <SheetTitle className="sr-only">{logoAriaLabel}</SheetTitle>
                    <div
                        className={cn(
                            'flex h-10 w-full items-center justify-center overflow-hidden',
                            !branding.logo_url &&
                                'text-lg font-semibold text-(--dashboard-primary)',
                        )}
                        aria-label={!branding.logo_url ? logoAriaLabel : undefined}
                    >
                        {branding.logo_url ? (
                            <img
                                src={branding.logo_url}
                                alt={logoAriaLabel}
                                className="h-full w-full object-contain object-center"
                                decoding="async"
                            />
                        ) : (
                            <span aria-hidden>{brandInitial}</span>
                        )}
                    </div>
                </SheetHeader>
                <nav className="flex flex-col gap-1 p-3">
                    {links.map((l, i) => {
                        const active = isNavRouteActive(l.routeName);
                        const step =
                            !prefersReducedMotion && sweepPath?.length
                                ? sweepPath.indexOf(i)
                                : -1;
                        const row = (
                            <Link
                                href={l.href}
                                onClick={() => setOpen(false)}
                                className={cn(
                                    'flex items-center gap-2 rounded-[length:var(--dashboard-sidebar-row-radius,var(--dashboard-radius-lg))] px-3 py-2 text-sm text-[var(--dashboard-sidebar-text)] transition-colors hover:bg-[var(--dashboard-sidebar-hover)]',
                                    active &&
                                        'bg-[var(--dashboard-sidebar-active-bg)] font-medium text-[var(--dashboard-sidebar-active-fg)] hover:bg-[var(--dashboard-sidebar-active-bg)]',
                                )}
                            >
                                <l.icon className="size-4 shrink-0" />
                                {l.label}
                            </Link>
                        );
                        return (
                            <motion.div
                                key={`${l.label}-${i}`}
                                whileHover={
                                    prefersReducedMotion
                                        ? undefined
                                        : { x: 3 }
                                }
                                transition={{
                                    type: 'spring',
                                    stiffness: 440,
                                    damping: 30,
                                }}
                            >
                                {step >= 0 ? (
                                    <motion.div
                                        key={`m-sweep-${sweepTick}-${i}`}
                                        initial={{ x: 0 }}
                                        animate={{ x: [0, 6, 0] }}
                                        transition={{
                                            delay: step * 0.042,
                                            duration: 0.26,
                                            ease: [0.22, 1, 0.36, 1],
                                        }}
                                    >
                                        {row}
                                    </motion.div>
                                ) : (
                                    row
                                )}
                            </motion.div>
                        );
                    })}
                </nav>
            </SheetContent>
        </Sheet>
    );
}
