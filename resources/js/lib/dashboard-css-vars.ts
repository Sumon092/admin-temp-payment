import {
    dashboardDesignTokens,
    dashboardThemes,
    pickShadow,
    type ThemeSurface,
} from '@/config/theme.config';
import type {
    AppearanceScale,
    ColorMode,
    DashboardThemeId,
} from '@/types/theme';

function mulRadius(remStr: string, pct: number): string {
    const n = parseFloat(remStr);
    if (Number.isNaN(n)) return remStr;
    return `${(n * pct) / 100}rem`;
}

export function resolveSurface(
    themeId: DashboardThemeId,
    mode: ColorMode,
): ThemeSurface {
    const t = dashboardThemes[themeId];
    return mode === 'dark' ? t.dark : t.light;
}

/** Maps palette + tokens to inline style props for `document.documentElement` */
export function buildDashboardCssProperties(
    themeId: DashboardThemeId,
    mode: ColorMode,
    appearance: AppearanceScale,
): Record<string, string> {
    const s = resolveSurface(themeId, mode);
    const r = dashboardDesignTokens.radius;
    const sp = dashboardDesignTokens.spacing;
    const ty = dashboardDesignTokens.typography;
    const bp = dashboardDesignTokens.breakpoints;
    const sf = appearance.spacing / 100;

    const cardShadow = pickShadow(appearance.shadow);

    const props: Record<string, string> = {
        /* shadcn semantic (oklch not required — browser accepts hex/rgba) */
        '--background': s.background,
        '--foreground': s.text,
        '--card': s.card,
        '--card-foreground': s.text,
        '--popover': s.surface,
        '--popover-foreground': s.text,
        '--primary': s.primary,
        '--primary-foreground': s.primaryForeground,
        '--secondary': s.secondary,
        '--secondary-foreground': s.secondaryForeground,
        '--muted': s.mutedBg,
        '--muted-foreground': s.muted,
        '--accent': s.accent,
        '--accent-foreground': s.accentForeground,
        '--destructive': s.danger,
        '--destructive-foreground': s.primaryForeground,
        '--border': s.border,
        '--input': s.border,
        '--ring': s.ring,
        '--chart-1': s.chart1,
        '--chart-2': s.chart2,
        '--chart-3': s.chart3,
        '--chart-4': s.chart4,
        '--chart-5': s.chart5,
        '--sidebar': s.sidebar,
        '--sidebar-foreground': s.sidebarText,
        '--sidebar-primary': s.primary,
        '--sidebar-primary-foreground': s.primaryForeground,
        '--sidebar-accent': s.mutedBg,
        '--sidebar-accent-foreground': s.sidebarText,
        '--sidebar-border': s.border,
        '--sidebar-ring': s.ring,
        '--radius': mulRadius('0.625rem', appearance.radius),
        '--radius-md': mulRadius('0.5rem', appearance.radius),
        '--radius-lg': mulRadius('0.625rem', appearance.radius),

        /* dashboard-specific */
        '--dashboard-bg': s.background,
        '--dashboard-canvas': s.canvas,
        '--dashboard-surface': s.surface,
        '--dashboard-card': s.card,
        '--dashboard-sidebar': s.sidebar,
        '--dashboard-sidebar-text': s.sidebarText,
        '--dashboard-topbar': s.topbar,
        '--dashboard-topbar-text': s.topbarText,
        '--dashboard-text': s.text,
        '--dashboard-muted': s.muted,
        /** Subtle fills (table headers, toolbar wells, select hover) */
        '--dashboard-muted-bg': s.mutedBg,
        '--dashboard-border': s.border,
        '--dashboard-primary': s.primary,
        '--dashboard-secondary': s.secondary,
        '--dashboard-accent': s.accent,
        '--dashboard-success': s.success,
        '--dashboard-warning': s.warning,
        '--dashboard-danger': s.danger,
        '--dashboard-info': s.info,
        '--dashboard-chart-1': s.chart1,
        '--dashboard-chart-2': s.chart2,
        '--dashboard-chart-3': s.chart3,
        '--dashboard-chart-4': s.chart4,
        '--dashboard-chart-5': s.chart5,
        '--dashboard-table-header': s.tableHeader,
        '--dashboard-table-row-hover': s.tableRowHover,
        '--dashboard-table-border': s.tableBorder,
        '--dashboard-table-stripe': s.tableStripe,
        '--dashboard-card-shadow': cardShadow,

        '--dashboard-radius-xs': mulRadius(r.xs, appearance.radius),
        '--dashboard-radius-sm': mulRadius(r.sm, appearance.radius),
        '--dashboard-radius-md': mulRadius(r.md, appearance.radius),
        '--dashboard-radius-lg': mulRadius(r.lg, appearance.radius),
        '--dashboard-radius-xl': mulRadius(r.xl, appearance.radius),
        '--dashboard-radius-2xl': mulRadius(r['2xl'], appearance.radius),
        '--dashboard-radius-card': mulRadius(r.lg, appearance.radius),
        '--dashboard-radius-full': r.full,

        '--dashboard-font-h1': ty.h1,
        '--dashboard-font-h2': ty.h2,
        '--dashboard-font-h3': ty.h3,
        '--dashboard-font-h4': ty.h4,
        '--dashboard-font-h5': ty.h5,
        '--dashboard-font-h6': ty.h6,
        '--dashboard-font-p': ty.paragraph,
        '--dashboard-font-small': ty.small,
        '--dashboard-font-label': ty.label,
        '--dashboard-font-button': ty.button,
        '--dashboard-font-table': ty.table,
        '--dashboard-font-card-title': ty.cardTitle,
        '--dashboard-font-sidebar-item': ty.sidebarItem,
        '--dashboard-font-topbar': ty.topbar,

        '--dashboard-gap-page-inline': `calc(${sp.pagePaddingInline} * ${sf})`,
        '--dashboard-gap-page-block': `calc(${sp.pagePaddingBlock} * ${sf})`,
        /** @deprecated Use --dashboard-gap-page-inline or -block; kept for any custom CSS */
        '--dashboard-gap-page': `calc(${sp.pagePaddingInline} * ${sf})`,
        '--dashboard-gap-section': `calc(${sp.sectionGap} * ${sf})`,
        '--dashboard-gap-card': `calc(${sp.cardPadding} * ${sf})`,
        '--dashboard-gap-grid': `calc(${sp.gridGap} * ${sf})`,
        '--dashboard-sidebar-pad': `calc(${sp.sidebarPadding} * ${sf})`,
        '--dashboard-sidebar-max-width': sp.sidebarMaxWidth,
        '--dashboard-sidebar-nav-gap': `calc(${sp.sidebarNavGap} * ${sf})`,
        '--dashboard-sidebar-subnav-gap': `calc(${sp.sidebarSubnavGap} * ${sf})`,
        '--dashboard-menu-item-gap': sp.menuItemGap,
        '--dashboard-form-field-gap': `calc(${sp.formFieldGap} * ${sf})`,
        '--dashboard-table-cell-px': `calc(${sp.tableCellPaddingX} * ${sf})`,
        '--dashboard-table-cell-py': `calc(${sp.tableCellPaddingY} * ${sf})`,
        '--dashboard-button-pad-x': `calc(${sp.buttonPaddingX} * ${sf})`,
        '--dashboard-button-pad-y': `calc(${sp.buttonPaddingY} * ${sf})`,

        '--dashboard-bp-mobile': bp.mobile,
        '--dashboard-bp-tablet': bp.tablet,
        '--dashboard-bp-laptop': bp.laptop,
        '--dashboard-bp-desktop': bp.desktop,
        '--dashboard-bp-large': bp.largeDesktop,

        /* Original sidebar background — never overridden so account-card always looks dark */
        '--dashboard-sidebar-bg': s.sidebar,
        /** Foreground for that strip (light copy on dark `sidebar`). Not swapped in light mode — `--dashboard-sidebar-text` is panel chrome there. */
        '--dashboard-sidebar-bg-text': s.sidebarText,

        /* Sidebar row chrome — derived from active theme surface (not hardcoded) */
        '--dashboard-sidebar-edge': s.border,
        '--dashboard-sidebar-hover': s.mutedBg,
        '--dashboard-sidebar-divider': s.border,
        '--dashboard-sidebar-active-bg': s.primary,
        '--dashboard-sidebar-active-fg': s.primaryForeground,
        '--dashboard-sidebar-row-radius': mulRadius(r.lg, appearance.radius),
    };

    /**
     * Light mode: sidebar panel matches the style guide (clean white / card surface).
     * Theme `sidebar` is often a dark strip for contrast with the old layout; here the
     * shell uses `card` + `text` so every palette keeps brand colors on rows/hover/active.
     * Edge matches the panel so there is no visible outer rule (contrast vs main canvas only).
     * Active nav text stays `primaryForeground` (not `text`): many themes set `text` === `primary`
     * for body copy on light pages (e.g. Dark Pro), which would make labels vanish on a primary pill.
     */
    if (mode === 'light') {
        props['--dashboard-sidebar'] = s.card;
        props['--sidebar'] = s.card;
        props['--dashboard-sidebar-text'] = s.text;
        props['--sidebar-foreground'] = s.text;
        props['--sidebar-accent-foreground'] = s.text;
        props['--dashboard-sidebar-edge'] = s.border;
    }

    const ff = appearance.font / 100;
    props['--dashboard-font-scale'] = String(ff);

    return props;
}

export function applyCssProperties(
    el: HTMLElement,
    props: Record<string, string>,
): void {
    for (const [k, v] of Object.entries(props)) {
        el.style.setProperty(k, v);
    }
}
