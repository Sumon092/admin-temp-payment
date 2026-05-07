import { dashboardThemes } from '@/config/theme.config';
import { AdminPageSection } from '@/components/admin/AdminPageSection';
import { AdminPageShell } from '@/components/admin/AdminPageShell';
import { useDashboardTheme } from '@/components/ui/ThemeProvider';
import { Button, buttonVariants } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/PageHeader';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { userIsAdmin } from '@/lib/auth-role';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import type { AppearanceScale, DashboardThemeId } from '@/types/theme';
import { defaultAppearanceScale } from '@/types/theme';
import { Head, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    Check,
    LayoutGrid,
    Monitor,
    Moon,
    Palette,
    PanelLeft,
    RotateCcw,
    Sparkles,
    Sun,
    Type,
} from 'lucide-react';

const THEME_IDS = Object.keys(dashboardThemes) as DashboardThemeId[];

const selectTriggerClass =
    'w-full border-(--dashboard-border) bg-(--dashboard-card) text-(--dashboard-text) shadow-none';

export default function AppearanceSettings() {
    const { auth } = usePage<PageProps>().props;
    const {
        themeId,
        setThemeId,
        mode,
        modePreference,
        setModePreference,
        appearance,
        setAppearance,
    } = useDashboardTheme();

    const patchAppearance = (partial: Partial<AppearanceScale>) => {
        setAppearance({ ...appearance, ...partial });
    };

    return (
        <AdminPageShell
            title="Appearance"
            breadcrumbs={[
                userIsAdmin(auth.user)
                    ? { label: 'Admin', href: route('admin.dashboard') }
                    : { label: 'Overview', href: route('overview.index') },
                { label: 'Appearance' },
            ]}
        >
            <Head title="Appearance" />
            <PageHeader
                className="space-y-1"
                title="Appearance & theme"
                description="Tune the dashboard palette, brightness, and layout density. Settings persist in this browser via localStorage; sync them to your API when you store preferences per user."
                descriptionClassName="max-w-none"
            />

            <div className="grid gap-(--dashboard-gap-section) lg:grid-cols-12 lg:items-start">
                <div className="flex min-w-0 flex-col gap-(--dashboard-gap-section) lg:col-span-7">
                    <AdminPageSection
                        delay={0.02}
                        title="Color palette"
                        description="Pick a preset and how light or dark the interface should be."
                        icon={Palette}
                    >
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label
                                    id="appearance-mode-label"
                                    className="text-(length:--dashboard-font-label) text-(--dashboard-text)"
                                >
                                    Brightness
                                </Label>
                                <div
                                    role="group"
                                    aria-labelledby="appearance-mode-label"
                                    className="flex flex-wrap gap-1 rounded-(--dashboard-radius-md) border border-(--dashboard-border) bg-(--dashboard-bg) p-1"
                                >
                                    {(
                                        [
                                            {
                                                value: 'light' as const,
                                                label: 'Light',
                                                icon: Sun,
                                            },
                                            {
                                                value: 'dark' as const,
                                                label: 'Dark',
                                                icon: Moon,
                                            },
                                            {
                                                value: 'system' as const,
                                                label: 'System',
                                                icon: Monitor,
                                            },
                                        ] as const
                                    ).map(({ value, label, icon: Icon }) => {
                                        const active = modePreference === value;
                                        return (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() =>
                                                    setModePreference(value)
                                                }
                                                className={cn(
                                                    buttonVariants({
                                                        variant: 'ghost',
                                                        size: 'sm',
                                                    }),
                                                    'flex-1 gap-1.5 rounded-(--dashboard-radius-sm) border border-transparent text-(length:--dashboard-font-small) text-(--dashboard-muted) sm:flex-initial sm:px-4',
                                                    active &&
                                                        'border-(--dashboard-border) bg-(--dashboard-card) text-(--dashboard-text) shadow-(--dashboard-card-shadow)',
                                                )}
                                            >
                                                <Icon
                                                    className="size-3.5 shrink-0 opacity-80"
                                                    strokeWidth={2}
                                                    aria-hidden
                                                />
                                                {label}
                                            </button>
                                        );
                                    })}
                                </div>
                                <p className="text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                    {modePreference === 'system'
                                        ? `Following the OS setting (${mode === 'dark' ? 'dark' : 'light'} right now).`
                                        : `Fixed to ${modePreference} mode.`}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-(length:--dashboard-font-label) text-(--dashboard-text)">
                                    Preset
                                </Label>
                                <div
                                    className="grid grid-cols-2 gap-3 sm:grid-cols-3"
                                    role="list"
                                >
                                    {THEME_IDS.map((id) => {
                                        const theme = dashboardThemes[id];
                                        const surface = theme[mode];
                                        const selected = themeId === id;
                                        return (
                                            <button
                                                key={id}
                                                type="button"
                                                role="listitem"
                                                onClick={() => setThemeId(id)}
                                                aria-pressed={selected}
                                                className={cn(
                                                    'group relative flex flex-col overflow-hidden rounded-(--dashboard-radius-lg) border text-left transition-[box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--dashboard-primary) focus-visible:ring-offset-2 focus-visible:ring-offset-(--dashboard-card)',
                                                    selected
                                                        ? 'border-(--dashboard-primary) shadow-[0_0_0_1px_var(--dashboard-primary)]'
                                                        : 'border-(--dashboard-border) hover:border-(--dashboard-muted)',
                                                )}
                                            >
                                                <div
                                                    className="flex h-14 w-full"
                                                    aria-hidden
                                                >
                                                    <span
                                                        className="flex-[1.1]"
                                                        style={{
                                                            background:
                                                                surface.sidebar,
                                                        }}
                                                    />
                                                    <span
                                                        className="flex-1"
                                                        style={{
                                                            background:
                                                                surface.primary,
                                                        }}
                                                    />
                                                    <span
                                                        className="flex-1"
                                                        style={{
                                                            background:
                                                                surface.accent,
                                                        }}
                                                    />
                                                    <span
                                                        className="flex-[1.2]"
                                                        style={{
                                                            background:
                                                                surface.card,
                                                        }}
                                                    />
                                                </div>
                                                <div className="flex items-center justify-between gap-2 border-t border-(--dashboard-border) bg-(--dashboard-card) px-2.5 py-2">
                                                    <span className="truncate text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)">
                                                        {theme.name}
                                                    </span>
                                                    {selected ? (
                                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--dashboard-primary) text-(--dashboard-sidebar-active-fg)">
                                                            <Check
                                                                className="size-3.5"
                                                                strokeWidth={2.5}
                                                                aria-hidden
                                                            />
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </AdminPageSection>

                    <AdminPageSection
                        delay={0.04}
                        title="Typography & density"
                        description="Adjust type size, spacing, corners, and elevation. Changes apply across tables, cards, and navigation."
                        icon={Type}
                    >
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="appearance-font">
                                    Font scale
                                </Label>
                                <Select
                                    value={String(appearance.font)}
                                    onValueChange={(v) =>
                                        patchAppearance({
                                            font: Number(
                                                v,
                                            ) as AppearanceScale['font'],
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="appearance-font"
                                        className={selectTriggerClass}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="90">90%</SelectItem>
                                        <SelectItem value="100">
                                            100% (default)
                                        </SelectItem>
                                        <SelectItem value="110">
                                            110%
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                    Scales dashboard typography tokens.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="appearance-spacing">
                                    Spacing scale
                                </Label>
                                <Select
                                    value={String(appearance.spacing)}
                                    onValueChange={(v) =>
                                        patchAppearance({
                                            spacing: Number(
                                                v,
                                            ) as AppearanceScale['spacing'],
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="appearance-spacing"
                                        className={selectTriggerClass}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="90">Tighter</SelectItem>
                                        <SelectItem value="100">
                                            Balanced
                                        </SelectItem>
                                        <SelectItem value="110">Roomier</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                    Page padding, gaps, and component rhythm.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="appearance-radius">
                                    Corner radius
                                </Label>
                                <Select
                                    value={String(appearance.radius)}
                                    onValueChange={(v) =>
                                        patchAppearance({
                                            radius: Number(
                                                v,
                                            ) as AppearanceScale['radius'],
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="appearance-radius"
                                        className={selectTriggerClass}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="90">
                                            Tighter corners
                                        </SelectItem>
                                        <SelectItem value="100">
                                            Default radius
                                        </SelectItem>
                                        <SelectItem value="110">
                                            Rounder UI
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                    Cards, inputs, and buttons.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="appearance-shadow">
                                    Shadow depth
                                </Label>
                                <Select
                                    value={appearance.shadow}
                                    onValueChange={(v) =>
                                        patchAppearance({
                                            shadow: v as AppearanceScale['shadow'],
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="appearance-shadow"
                                        className={selectTriggerClass}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Flat</SelectItem>
                                        <SelectItem value="sm">Subtle</SelectItem>
                                        <SelectItem value="md">Medium</SelectItem>
                                        <SelectItem value="lg">Deep</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                    Card and floating surface elevation.
                                </p>
                            </div>
                        </div>

                        <Separator className="my-6 bg-(--dashboard-border)" />

                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="border-(--dashboard-border) text-(--dashboard-text)"
                                onClick={() =>
                                    setAppearance(defaultAppearanceScale)
                                }
                            >
                                <RotateCcw
                                    className="size-3.5"
                                    strokeWidth={2}
                                    aria-hidden
                                />
                                Reset density
                            </Button>
                            <span className="text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                Restores font, spacing, radius, and shadows to
                                defaults.
                            </span>
                        </div>
                    </AdminPageSection>

                    <AdminPageSection
                        delay={0.06}
                        density="compact"
                        title="Sidebar layout"
                        description="Compact mode is toggled from the desktop sidebar footer today."
                        icon={PanelLeft}
                    >
                        <div className="flex flex-col gap-3 rounded-(--dashboard-radius-md) border border-(--dashboard-border) bg-(--dashboard-bg) p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                            <div className="min-w-0 space-y-1">
                                <p className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)">
                                    Collapsed navigation
                                </p>
                                <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                    A dedicated control will land here when
                                    sidebar width is persisted with your account
                                    model.
                                </p>
                            </div>
                            <Switch
                                checked={false}
                                disabled
                                className="shrink-0"
                                aria-label="Sidebar compact mode (coming soon)"
                            />
                        </div>
                    </AdminPageSection>
                </div>

                <div className="min-w-0 lg:col-span-5">
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05, duration: 0.22 }}
                        className="lg:sticky lg:top-4"
                    >
                        <AdminPageSection
                            title="Live preview"
                            description="Uses your current tokens—switch presets to compare."
                            icon={Sparkles}
                        >
                            <div
                                className="overflow-hidden rounded-(--dashboard-radius-lg) border border-(--dashboard-border) bg-(--dashboard-card) shadow-(--dashboard-card-shadow)"
                                aria-hidden
                            >
                                <div className="flex h-[200px] min-h-[200px] text-left text-(length:--dashboard-font-small)">
                                    <div
                                        className="flex w-[28%] max-w-28 flex-col border-r border-(--dashboard-border) bg-(--dashboard-sidebar) py-2 pl-2 pr-1 text-(--dashboard-sidebar-text)"
                                    >
                                        <div className="mb-2 flex items-center gap-1.5 px-1">
                                            <LayoutGrid
                                                className="size-3.5 shrink-0 opacity-90"
                                                strokeWidth={2}
                                            />
                                            <span className="truncate text-[0.65rem] font-semibold uppercase tracking-wide opacity-90">
                                                App
                                            </span>
                                        </div>
                                        <div className="space-y-1">
                                            <div className="rounded-(--dashboard-radius-sm) bg-(--dashboard-sidebar-text)/15 px-1.5 py-1 text-[0.7rem]">
                                                Overview
                                            </div>
                                            <div className="rounded-(--dashboard-radius-sm) px-1.5 py-1 text-[0.7rem] opacity-70">
                                                Reports
                                            </div>
                                            <div className="rounded-(--dashboard-radius-sm) px-1.5 py-1 text-[0.7rem] opacity-70">
                                                Billing
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex min-w-0 flex-1 flex-col bg-(--dashboard-surface)">
                                        <div className="flex h-8 items-center border-b border-(--dashboard-border) bg-(--dashboard-topbar) px-2 text-(length:--dashboard-font-small) font-medium text-(--dashboard-topbar-text)">
                                            <span className="truncate">
                                                Sample workspace
                                            </span>
                                        </div>
                                        <div className="flex flex-1 flex-col gap-2 p-3">
                                            <p className="text-(length:--dashboard-font-h6) font-semibold tracking-tight text-(--dashboard-text)">
                                                Revenue
                                            </p>
                                            <p className="leading-relaxed text-(--dashboard-muted)">
                                                Preview of body copy and muted
                                                secondary text on cards.
                                            </p>
                                            <div className="mt-auto flex flex-wrap gap-2">
                                                <span
                                                    className={cn(
                                                        buttonVariants({
                                                            size: 'sm',
                                                        }),
                                                        'pointer-events-none h-7 px-2.5 text-xs',
                                                    )}
                                                >
                                                    Primary
                                                </span>
                                                <span
                                                    className={cn(
                                                        buttonVariants({
                                                            variant: 'outline',
                                                            size: 'sm',
                                                        }),
                                                        'pointer-events-none h-7 border-(--dashboard-border) bg-(--dashboard-card) px-2.5 text-xs text-(--dashboard-text)',
                                                    )}
                                                >
                                                    Secondary
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </AdminPageSection>
                    </motion.div>
                </div>
            </div>
        </AdminPageShell>
    );
}
