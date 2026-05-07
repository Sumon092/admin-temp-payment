import type { NavItem } from '@/config/navigation.config';

/** True when this exact named route is the current page. */
export function isNavRouteActive(routeName?: string): boolean {
    return Boolean(routeName && route().current(routeName));
}

/** True if this item or any descendant matches the current route. */
export function navSubtreeHasActiveRoute(item: NavItem): boolean {
    if (isNavRouteActive(item.routeName)) return true;
    return item.children?.some((c) => navSubtreeHasActiveRoute(c)) ?? false;
}

/** Active pill only for leaf links that declare a matching route. */
export function navLeafActive(item: NavItem): boolean {
    return !item.children?.length && isNavRouteActive(item.routeName);
}

/** First concrete URL for a branch (for collapsed icon link). Skips parent `#` stubs. */
export function firstRoutableHref(item: NavItem): string {
    if (item.routeName) return route(item.routeName);
    for (const c of item.children ?? []) {
        if (c.routeName) return route(c.routeName);
    }
    for (const c of item.children ?? []) {
        const h = firstRoutableHref(c);
        if (h !== '#') return h;
    }
    if (item.href && item.href !== '#') return item.href;
    return '#';
}

function toPathname(url: string): string {
    const withoutQuery = url.split('?')[0] ?? '';
    try {
        if (withoutQuery.startsWith('http://') || withoutQuery.startsWith('https://')) {
            return new URL(withoutQuery).pathname;
        }
    } catch {
        /* ignore */
    }
    return withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
}

function normalizeTrailingSlash(path: string): string {
    if (path.length > 1 && path.endsWith('/')) {
        return path.slice(0, -1);
    }
    return path || '/';
}

/** Match current Inertia URL to a named route (avoids Ziggy `current()` lag vs `page.url` during visits). */
export function inertiaPageMatchesRoute(
    pageUrl: string,
    routeName: string,
): boolean {
    try {
        const generated = normalizeTrailingSlash(toPathname(route(routeName)));
        const current = normalizeTrailingSlash(toPathname(pageUrl));
        if (current === generated) return true;
        return current.startsWith(`${generated}/`);
    } catch {
        return false;
    }
}

/** True if this item or any descendant matches the given Inertia page URL path. */
export function navSubtreeMatchesInertiaPage(
    item: NavItem,
    pageUrl: string,
): boolean {
    if (item.routeName && inertiaPageMatchesRoute(pageUrl, item.routeName)) {
        return true;
    }
    return item.children?.some((c) => navSubtreeMatchesInertiaPage(c, pageUrl)) ?? false;
}

/** Row kinds that participate in desktop sidebar “sweep” motion (expanded). */
export type NavSweepRowKind = 'leaf' | 'parent-link';

export type NavSweepRowMeta = {
    flatIndex: number;
    routeName: string;
    depth: number;
    kind: NavSweepRowKind;
};

/** DFS order of routable rows as rendered in the expanded sidebar (parent link before its subtree). */
export function buildDesktopNavSweepRowsExpanded(
    nav: NavItem[],
): NavSweepRowMeta[] {
    const rows: NavSweepRowMeta[] = [];
    const visit = (items: NavItem[], depth: number) => {
        for (const item of items) {
            const children = item.children;
            if (children?.length) {
                if (item.routeName) {
                    rows.push({
                        flatIndex: rows.length,
                        routeName: item.routeName,
                        depth,
                        kind: 'parent-link',
                    });
                }
                visit(children, depth + 1);
            } else if (item.routeName) {
                rows.push({
                    flatIndex: rows.length,
                    routeName: item.routeName,
                    depth,
                    kind: 'leaf',
                });
            }
        }
    };
    visit(nav, 0);
    return rows;
}

export function findActiveNavSweepFlatIndexExpanded(
    pageUrl: string,
    rows: NavSweepRowMeta[],
): number | null {
    const idx = rows.findIndex((r) =>
        inertiaPageMatchesRoute(pageUrl, r.routeName),
    );
    return idx >= 0 ? idx : null;
}

export function findSweepFlatIndexForNavItem(
    rows: NavSweepRowMeta[],
    item: NavItem,
    depth: number,
    kind: NavSweepRowKind,
): number | undefined {
    const routeName = item.routeName;
    if (!routeName) return undefined;
    const hit = rows.find(
        (r) =>
            r.kind === kind &&
            r.depth === depth &&
            r.routeName === routeName,
    );
    return hit?.flatIndex;
}

/** Top-level slot when the sidebar is collapsed (one icon row per root item). */
export function findActiveNavSweepTopIndexCollapsed(
    nav: NavItem[],
    pageUrl: string,
): number | null {
    for (let i = 0; i < nav.length; i++) {
        if (navSubtreeMatchesInertiaPage(nav[i], pageUrl)) {
            return i;
        }
    }
    return null;
}

/** Ordered indices from `from` to `to` (inclusive), stepping by ±1. */
export function buildNavSweepInclusivePath(
    fromIndex: number,
    toIndex: number,
): number[] {
    if (fromIndex === toIndex) return [fromIndex];
    const out: number[] = [];
    const step = fromIndex < toIndex ? 1 : -1;
    for (let i = fromIndex; i !== toIndex + step; i += step) {
        out.push(i);
    }
    return out;
}

/** Same link order as the mobile drawer (flattened children-first for grouped items). */
export function buildMobileNavSweepRows(
    nav: NavItem[],
): { routeName?: string; flatIndex: number }[] {
    const out: { routeName?: string; flatIndex: number }[] = [];
    let flatIndex = 0;
    for (const item of nav) {
        if (item.children?.length) {
            for (const c of item.children) {
                if (c.routeName) {
                    out.push({ routeName: c.routeName, flatIndex: flatIndex++ });
                }
            }
            continue;
        }
        if (item.routeName) {
            out.push({ routeName: item.routeName, flatIndex: flatIndex++ });
        }
    }
    return out;
}

export function findActiveMobileNavSweepIndex(
    pageUrl: string,
    rows: ReturnType<typeof buildMobileNavSweepRows>,
): number | null {
    const idx = rows.findIndex(
        (r) =>
            Boolean(r.routeName) &&
            inertiaPageMatchesRoute(pageUrl, r.routeName!),
    );
    return idx >= 0 ? idx : null;
}

/** Top-level `openId` (`label` + `0`) when any nested child is active (single expanded group). */
export function findTopParentOpenId(items: NavItem[], pageUrl: string): string | null {
    const depth = 0;
    for (const item of items) {
        const id = item.label + depth;
        if (item.children?.length && navSubtreeMatchesInertiaPage(item, pageUrl)) {
            return id;
        }
    }
    return null;
}
