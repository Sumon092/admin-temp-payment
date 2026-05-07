export type DashboardThemeId =
    | 'purpleModern'
    | 'financeGreen'
    | 'blueSaaS'
    | 'orangeCRM'
    | 'emeraldAdmin'
    | 'darkPro';

export type ColorMode = 'light' | 'dark';

export type AppearanceScale = {
    font: 90 | 100 | 110;
    spacing: 90 | 100 | 110;
    radius: 90 | 100 | 110;
    shadow: 'none' | 'sm' | 'md' | 'lg';
};

export type SidebarStyle = 'wide' | 'compact';

export const defaultAppearanceScale: AppearanceScale = {
    font: 100,
    spacing: 100,
    radius: 100,
    shadow: 'md',
};

export const dashboardThemeIdList = [
    'purpleModern',
    'financeGreen',
    'blueSaaS',
    'orangeCRM',
    'emeraldAdmin',
    'darkPro',
] as const satisfies readonly DashboardThemeId[];
