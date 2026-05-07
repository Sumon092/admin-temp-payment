import { sidebarNavigationForRole, type NavItem } from '@/config/navigation.config';
import { userIsAdmin } from '@/lib/auth-role';
import {
    buildDesktopNavSweepRowsExpanded,
    buildNavSweepInclusivePath,
    findActiveNavSweepFlatIndexExpanded,
    findActiveNavSweepTopIndexCollapsed,
    findSweepFlatIndexForNavItem,
    findTopParentOpenId,
    firstRoutableHref,
    navLeafActive,
    navSubtreeHasActiveRoute,
    type NavSweepRowKind,
    type NavSweepRowMeta,
} from '@/lib/nav-active';
import { brandingInitialLetter } from '@/lib/branding-initial';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, PanelLeftClose } from 'lucide-react';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { UserDropdown } from '@/components/layout/UserDropdown';

const STORAGE_COLLAPSED = 'admin:sidebar-collapsed';

const navPillRadius =
    'rounded-[length:var(--dashboard-sidebar-row-radius,var(--dashboard-radius-lg))]';

const rowBase = cn(
    'flex min-w-0 items-center gap-3 px-2.5 py-2.5 text-[length:var(--dashboard-font-sidebar-item)] text-(--dashboard-sidebar-text) transition-colors hover:bg-(--dashboard-sidebar-hover)',
    navPillRadius,
);

const leafActiveCls =
    'bg-(--dashboard-sidebar-active-bg) font-medium text-(--dashboard-sidebar-active-fg) hover:bg-(--dashboard-sidebar-active-bg)';

type NavSweepContextValue = {
    expandedRows: NavSweepRowMeta[];
    sweepTick: number;
    sweepPath: number[] | null;
    reduceMotion: boolean;
};

const NavSweepContext = createContext<NavSweepContextValue | null>(null);

/** Caterpillar pulse only along `sweepPath` when the active route changes. */
function SweepRowShell({
    flatIndex,
    children,
}: {
    flatIndex?: number;
    children: ReactNode;
}) {
    const ctx = useContext(NavSweepContext);
    if (
        !ctx ||
        ctx.reduceMotion ||
        flatIndex === undefined ||
        !ctx.sweepPath?.length
    ) {
        return <>{children}</>;
    }
    const step = ctx.sweepPath.indexOf(flatIndex);
    if (step < 0) {
        return <>{children}</>;
    }
    return (
        <motion.div
            key={`nav-sweep-${ctx.sweepTick}-${flatIndex}`}
            className="min-w-0 w-full"
            initial={{ x: 0 }}
            animate={{ x: [0, 6, 0] }}
            transition={{
                delay: step * 0.042,
                duration: 0.26,
                ease: [0.22, 1, 0.36, 1],
            }}
        >
            {children}
        </motion.div>
    );
}

/** Expand/collapse without `height: auto` — smooth when multiple groups swap (accordion). */
function SidebarSubmenu({
    id,
    expanded,
    children,
}: {
    id: string;
    expanded: boolean;
    children: ReactNode;
}) {
    return (
        <div
            id={id}
            role="region"
            aria-hidden={!expanded}
            className={cn(
                'grid transition-[grid-template-rows] duration-200 ease-in-out motion-reduce:transition-none',
                expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
            )}
        >
            <div
                className={cn(
                    'min-h-0 overflow-hidden',
                    !expanded && 'pointer-events-none',
                )}
            >
                <div className="ml-2 flex flex-col gap-(--dashboard-sidebar-subnav-gap) overflow-hidden border-l border-(--dashboard-sidebar-divider) pl-3">
                    {children}
                </div>
            </div>
        </div>
    );
}

function NavLinkRow({
    item,
    depth,
    collapsed,
    openId,
    onToggleSubnav,
    collapsedTopIndex,
}: {
    item: NavItem;
    depth: number;
    collapsed: boolean;
    openId: string | null;
    onToggleSubnav: (id: string) => void;
    /** Top-level row index when `collapsed` (icon rail). */
    collapsedTopIndex?: number;
}) {
    const sweepCtx = useContext(NavSweepContext);
    const href = item.routeName ? route(item.routeName) : item.href ?? '#';
    const hasChildren = Boolean(item.children?.length);
    const id = item.label + depth;
    const expanded = openId === id;
    const branchActive = navSubtreeHasActiveRoute(item);
    const leafActive = navLeafActive(item);

    const sweepFlatIndex = useMemo(() => {
        if (collapsed && depth === 0) {
            return collapsedTopIndex;
        }
        if (collapsed || !sweepCtx || !item.routeName) {
            return undefined;
        }
        const kind: NavSweepRowKind = hasChildren
            ? 'parent-link'
            : 'leaf';
        return findSweepFlatIndexForNavItem(
            sweepCtx.expandedRows,
            item,
            depth,
            kind,
        );
    }, [
        collapsed,
        collapsedTopIndex,
        depth,
        hasChildren,
        item,
        sweepCtx,
    ]);

    if (collapsed && hasChildren && depth === 0) {
        const collapsedHref = firstRoutableHref(item);
        if (collapsedHref === '#') {
            return (
                <div className="flex justify-center">
                    <SweepRowShell flatIndex={sweepFlatIndex}>
                        <button
                            type="button"
                            title={item.label}
                            aria-label={item.label}
                            className={cn(
                                'flex size-10 items-center justify-center text-(--dashboard-sidebar-text) transition-colors hover:bg-(--dashboard-sidebar-hover)',
                                navPillRadius,
                                branchActive &&
                                'bg-(--dashboard-sidebar-active-bg) text-(--dashboard-sidebar-active-fg) hover:bg-(--dashboard-sidebar-active-bg)',
                            )}
                        >
                            <item.icon className="size-5 shrink-0" aria-hidden />
                        </button>
                    </SweepRowShell>
                </div>
            );
        }
        return (
            <div className="flex justify-center">
                <SweepRowShell flatIndex={sweepFlatIndex}>
                    <Link
                        href={collapsedHref}
                        onClick={(e) => e.stopPropagation()}
                        title={item.label}
                        className={cn(
                            'flex size-10 items-center justify-center text-(--dashboard-sidebar-text) transition-colors hover:bg-(--dashboard-sidebar-hover)',
                            navPillRadius,
                            branchActive &&
                            'bg-(--dashboard-sidebar-active-bg) text-(--dashboard-sidebar-active-fg) hover:bg-(--dashboard-sidebar-active-bg)',
                        )}
                    >
                        <item.icon className="size-5 shrink-0" aria-hidden />
                    </Link>
                </SweepRowShell>
            </div>
        );
    }

    if (hasChildren && !collapsed) {
        if (!item.routeName) {
            return (
                <div className="flex flex-col gap-(--dashboard-sidebar-subnav-gap)">
                    <button
                        type="button"
                        className={cn(
                            rowBase,
                            'w-full shrink-0 text-left',
                            branchActive && 'font-medium',
                        )}
                        aria-expanded={expanded}
                        aria-controls={`subnav-${id}`}
                        onClick={() => onToggleSubnav(id)}
                    >
                        <item.icon className="size-5 shrink-0" aria-hidden />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        <motion.span
                            className="shrink-0"
                            animate={{ rotate: expanded ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ChevronDown className="size-4" aria-hidden />
                        </motion.span>
                    </button>
                    <SidebarSubmenu id={`subnav-${id}`} expanded={expanded}>
                        {item.children!.map((child) => (
                            <NavLinkRow
                                key={`${child.label}-${depth + 1}`}
                                item={child}
                                depth={depth + 1}
                                collapsed={collapsed}
                                openId={openId}
                                onToggleSubnav={onToggleSubnav}
                                collapsedTopIndex={collapsedTopIndex}
                            />
                        ))}
                    </SidebarSubmenu>
                </div>
            );
        }

        return (
            <div className="flex flex-col gap-(--dashboard-sidebar-subnav-gap)">
                <div className="flex min-w-0 items-center gap-1">
                    <SweepRowShell flatIndex={sweepFlatIndex}>
                        <Link
                            href={href}
                            onClick={(e) => e.stopPropagation()}
                            className={cn(
                                rowBase,
                                'min-w-0 flex-1',
                                leafActive && leafActiveCls,
                                collapsed && 'justify-center px-0',
                            )}
                            title={collapsed ? item.label : undefined}
                        >
                            <item.icon className="size-5 shrink-0" aria-hidden />
                            {!collapsed && (
                                <span className="truncate">{item.label}</span>
                            )}
                        </Link>
                    </SweepRowShell>
                    <button
                        type="button"
                        className="rounded-md p-1.5 text-(--dashboard-sidebar-text) hover:bg-(--dashboard-sidebar-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--dashboard-primary)"
                        aria-expanded={expanded}
                        aria-label={`Toggle ${item.label} submenu`}
                        onClick={() => onToggleSubnav(id)}
                    >
                        <motion.span
                            animate={{ rotate: expanded ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ChevronDown className="size-4" />
                        </motion.span>
                    </button>
                </div>
                <SidebarSubmenu id={`subnav-${id}`} expanded={expanded}>
                    {item.children!.map((child) => (
                        <NavLinkRow
                            key={`${child.label}-${depth + 1}`}
                            item={child}
                            depth={depth + 1}
                            collapsed={collapsed}
                            openId={openId}
                            onToggleSubnav={onToggleSubnav}
                            collapsedTopIndex={collapsedTopIndex}
                        />
                    ))}
                </SidebarSubmenu>
            </div>
        );
    }

    return (
        <SweepRowShell flatIndex={sweepFlatIndex}>
            <Link
                href={href}
                onClick={(e) => e.stopPropagation()}
                className={cn(
                    rowBase,
                    'min-w-0 w-full shrink-0',
                    leafActive && leafActiveCls,
                    collapsed && 'justify-center px-0',
                )}
                title={collapsed ? item.label : undefined}
            >
                <item.icon className="size-5 shrink-0" aria-hidden />
                {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
        </SweepRowShell>
    );
}

export function Sidebar({
    collapsed,
    onToggleCollapsed,
}: {
    collapsed: boolean;
    onToggleCollapsed: () => void;
}) {
    const reduceMotion = useReducedMotion();
    const prefersReducedMotion = reduceMotion === true;
    const page = usePage<PageProps>();
    const user = page.props.auth.user;
    const branding = page.props.branding;
    const isAdmin = userIsAdmin(user);
    const brandInitial = brandingInitialLetter(branding.app_name);
    const logoAriaLabel = branding.app_name?.trim() || 'Application';
    const nav = useMemo(() => sidebarNavigationForRole(isAdmin), [isAdmin]);

    const expandedSweepRows = useMemo(
        () => buildDesktopNavSweepRowsExpanded(nav),
        [nav],
    );
    const [sweepTick, setSweepTick] = useState(0);
    const [sweepPath, setSweepPath] = useState<number[] | null>(null);
    const prevActiveSweepRef = useRef<number | null>(null);

    useEffect(() => {
        prevActiveSweepRef.current = null;
    }, [collapsed]);

    useEffect(() => {
        const activeIdx = collapsed
            ? findActiveNavSweepTopIndexCollapsed(nav, page.url)
            : findActiveNavSweepFlatIndexExpanded(page.url, expandedSweepRows);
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
    }, [page.url, nav, collapsed, expandedSweepRows, prefersReducedMotion]);

    const sweepContextValue = useMemo<NavSweepContextValue>(
        () => ({
            expandedRows: expandedSweepRows,
            sweepTick,
            sweepPath,
            reduceMotion: prefersReducedMotion,
        }),
        [expandedSweepRows, sweepTick, sweepPath, prefersReducedMotion],
    );

    /** Branch implied by the current URL (stable — no setState on navigation). */
    const urlOpenId = useMemo(
        () => findTopParentOpenId(nav, page.url),
        [nav, page.url],
    );
    /**
     * Submenu expansion override: `undefined` = follow URL branch; `null` = user collapsed;
     * string = user picked another branch (must win over `urlOpenId` while on a nested route).
     */
    const [manualOpenId, setManualOpenId] = useState<string | null | undefined>(
        undefined,
    );

    const openId = manualOpenId !== undefined ? manualOpenId : urlOpenId;

    useEffect(() => {
        setManualOpenId(undefined);
    }, [page.url]);

    const onToggleSubnav = useCallback(
        (id: string) => {
            setManualOpenId((prev) => {
                const effective = prev === undefined ? urlOpenId : prev;
                if (effective === id) {
                    return null;
                }
                return id;
            });
        },
        [urlOpenId],
    );

    return (
        <motion.aside
            initial={false}
            animate={{ width: collapsed ? 72 : 256 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="flex h-full min-h-0 min-w-0 max-w-[min(100%,var(--dashboard-sidebar-max-width))] shrink-0 flex-col overflow-hidden border-r border-(--dashboard-sidebar-edge) bg-(--dashboard-sidebar) text-(--dashboard-sidebar-text)"
        >
            {/* Header: full-width logo + collapse toggle */}
            <div
                className="flex h-14 shrink-0 items-center gap-2 border-b border-(--dashboard-sidebar-divider)"
                style={{ paddingInline: 'var(--dashboard-sidebar-pad)' }}
            >
                <motion.div
                    layout
                    className={cn(
                        'flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden',
                        collapsed ? 'h-9' : 'h-10',
                        !branding.logo_url &&
                            'text-base font-semibold text-(--dashboard-primary) sm:text-lg',
                    )}
                    aria-label={!branding.logo_url ? logoAriaLabel : undefined}
                >
                    {branding.logo_url ? (
                        <img
                            key={branding.logo_url}
                            src={branding.logo_url}
                            alt={logoAriaLabel}
                            className="h-full w-full object-contain object-center"
                            decoding="async"
                        />
                    ) : (
                        <span aria-hidden>{brandInitial}</span>
                    )}
                </motion.div>

                <button
                    type="button"
                    onClick={onToggleCollapsed}
                    className="hidden size-8 shrink-0 items-center justify-center rounded-lg text-(--dashboard-muted) transition-colors hover:bg-(--dashboard-sidebar-hover) hover:text-(--dashboard-sidebar-text) focus-visible:outline-none focus-visible:ring-(--dashboard-primary) lg:flex"
                    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    <motion.span
                        animate={{ rotate: collapsed ? 180 : 0 }}
                        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                        className="flex"
                    >
                        <PanelLeftClose className="size-4" />
                    </motion.span>
                </button>
            </div>

            {/* Navigation */}
            <nav
                className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto py-4"
                style={{ paddingInline: 'var(--dashboard-sidebar-pad)' }}
                aria-label="Main"
            >
                <NavSweepContext.Provider value={sweepContextValue}>
                    <div className="flex min-h-0 flex-1 flex-col justify-start gap-(--dashboard-sidebar-nav-gap)">
                        {nav.map((item: NavItem, topIdx) => (
                            <motion.div
                                key={item.label}
                                className="min-w-0"
                                whileHover={
                                    prefersReducedMotion || collapsed
                                        ? undefined
                                        : { x: 3 }
                                }
                                transition={{
                                    type: 'spring',
                                    stiffness: 420,
                                    damping: 30,
                                }}
                            >
                                <NavLinkRow
                                    item={item}
                                    depth={0}
                                    collapsed={collapsed}
                                    openId={openId}
                                    onToggleSubnav={onToggleSubnav}
                                    collapsedTopIndex={
                                        collapsed ? topIdx : undefined
                                    }
                                />
                            </motion.div>
                        ))}
                    </div>
                </NavSweepContext.Provider>
            </nav>

            {/* Footer */}
            <div
                className="mt-auto shrink-0 space-y-2 border-t border-(--dashboard-sidebar-divider) p-2 pb-5 pt-3 md:pb-6"
                style={{ paddingInline: 'var(--dashboard-sidebar-pad)' }}
            >
                <UserDropdown collapsed={collapsed} />
            </div>
        </motion.aside>
    );
}

export function useSidebarCollapsed(): [boolean, () => void] {
    const [collapsed, setCollapsed] = useState(() => {
        if (typeof window === 'undefined') return false;
        return localStorage.getItem(STORAGE_COLLAPSED) === '1';
    });

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_COLLAPSED, collapsed ? '1' : '0');
        } catch {
            /* ignore */
        }
    }, [collapsed]);

    const toggle = useCallback(() => setCollapsed((c) => !c), []);

    return [collapsed, toggle];
}
