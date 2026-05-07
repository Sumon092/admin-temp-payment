import { defaultDashboardThemeId } from '@/config/theme.config';
import {
    applyCssProperties,
    buildDashboardCssProperties,
} from '@/lib/dashboard-css-vars';
import { defaultAppearanceScale } from '@/types/theme';
import type {
    AppearanceScale,
    ColorMode,
    DashboardThemeId,
} from '@/types/theme';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useLayoutEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

const STORAGE_THEME = 'dashboard:theme';
const STORAGE_MODE = 'dashboard:color-mode';
const STORAGE_APPEARANCE = 'dashboard:appearance';

type ColorModePreference = ColorMode | 'system';

export type ThemeContextValue = {
    themeId: DashboardThemeId;
    setThemeId: (id: DashboardThemeId) => void;
    /** Resolved light/dark after system preference */
    mode: ColorMode;
    modePreference: ColorModePreference;
    setModePreference: (m: ColorModePreference) => void;
    appearance: AppearanceScale;
    setAppearance: (a: AppearanceScale) => void;
    toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const dashboardThemeIds: Record<string, true> = {
    purpleModern: true,
    financeGreen: true,
    blueSaaS: true,
    orangeCRM: true,
    emeraldAdmin: true,
    darkPro: true,
};

function readStored<T>(key: string, fallback: T, parse: (raw: string) => T): T {
    if (typeof window === 'undefined') return fallback;
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        return parse(raw);
    } catch {
        return fallback;
    }
}

function getSystemDark(): boolean {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function ThemeProvider({
    children,
    initialThemeId,
}: {
    children: ReactNode;
    initialThemeId?: DashboardThemeId;
}) {
    const [themeId, setThemeIdState] = useState<DashboardThemeId>(() =>
        readStored(STORAGE_THEME, initialThemeId ?? defaultDashboardThemeId, (r) =>
            r in dashboardThemeIds
                ? (r as DashboardThemeId)
                : defaultDashboardThemeId,
        ),
    );

    const [modePreference, setModePreferenceState] =
        useState<ColorModePreference>(() =>
            readStored(STORAGE_MODE, 'light', (r) =>
                r === 'light' || r === 'dark' || r === 'system'
                    ? r
                    : 'light',
            ),
        );

    const [appearance, setAppearanceState] = useState<AppearanceScale>(() =>
        readStored(STORAGE_APPEARANCE, defaultAppearanceScale, (r) => {
            try {
                return { ...defaultAppearanceScale, ...JSON.parse(r) };
            } catch {
                return defaultAppearanceScale;
            }
        }),
    );

    const [systemDark, setSystemDark] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const fn = () => setSystemDark(mq.matches);
        fn();
        mq.addEventListener('change', fn);
        return () => mq.removeEventListener('change', fn);
    }, []);

    const mode: ColorMode = useMemo(() => {
        if (modePreference === 'system') return systemDark ? 'dark' : 'light';
        return modePreference;
    }, [modePreference, systemDark]);

    useLayoutEffect(() => {
        document.documentElement.dataset.dashboardTheme = themeId;
        document.documentElement.dataset.colorMode = mode;
        document.documentElement.classList.toggle('dark', mode === 'dark');
        const props = buildDashboardCssProperties(themeId, mode, appearance);
        applyCssProperties(document.documentElement, props);
    }, [themeId, mode, appearance]);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_THEME, themeId);
        } catch {
            /* ignore */
        }
    }, [themeId]);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_MODE, modePreference);
        } catch {
            /* ignore */
        }
    }, [modePreference]);

    useEffect(() => {
        try {
            localStorage.setItem(
                STORAGE_APPEARANCE,
                JSON.stringify(appearance),
            );
        } catch {
            /* ignore */
        }
    }, [appearance]);

    const setThemeId = useCallback((id: DashboardThemeId) => {
        setThemeIdState(id);
    }, []);

    const setModePreference = useCallback((m: ColorModePreference) => {
        setModePreferenceState(m);
    }, []);

    const setAppearance = useCallback((a: AppearanceScale) => {
        setAppearanceState(a);
    }, []);

    const toggleMode = useCallback(() => {
        setModePreferenceState((prev) => {
            const resolved =
                prev === 'system' ? (systemDark ? 'dark' : 'light') : prev;
            return resolved === 'dark' ? 'light' : 'dark';
        });
    }, [systemDark]);

    const value = useMemo<ThemeContextValue>(
        () => ({
            themeId,
            setThemeId,
            mode,
            modePreference,
            setModePreference,
            appearance,
            setAppearance,
            toggleMode,
        }),
        [
            themeId,
            setThemeId,
            mode,
            modePreference,
            setModePreference,
            appearance,
            setAppearance,
            toggleMode,
        ],
    );

    return (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    );
}

export function useDashboardTheme(): ThemeContextValue {
    const ctx = useContext(ThemeContext);
    if (!ctx) {
        throw new Error('useDashboardTheme must be used within ThemeProvider');
    }
    return ctx;
}
