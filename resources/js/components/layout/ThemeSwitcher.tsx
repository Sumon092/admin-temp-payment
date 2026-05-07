import { dashboardThemes } from '@/config/theme.config';
import { useDashboardTheme } from '@/components/ui/ThemeProvider';
import type { DashboardThemeId } from '@/types/theme';
import { Button, buttonVariants } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Monitor, Moon, Palette, Sun } from 'lucide-react';

export function ThemeSwitcher({ className }: { className?: string }) {
    const {
        themeId,
        setThemeId,
        modePreference,
        setModePreference,
        toggleMode,
        mode,
    } = useDashboardTheme();

    return (
        <div className={cn('flex items-center gap-1', className)}>
            <motion.div whileTap={{ scale: 0.95 }}>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="rounded-full"
                    onClick={toggleMode}
                    aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                    {mode === 'dark' ? (
                        <Sun className="size-4" />
                    ) : (
                        <Moon className="size-4" />
                    )}
                </Button>
            </motion.div>

            <DropdownMenu>
                <DropdownMenuTrigger
                    type="button"
                    className={cn(
                        buttonVariants({ variant: 'ghost', size: 'icon' }),
                        'rounded-full',
                    )}
                    aria-label="Color theme"
                >
                    <Palette className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Color theme</DropdownMenuLabel>
                        <DropdownMenuRadioGroup
                            value={themeId}
                            onValueChange={(v) => setThemeId(v as DashboardThemeId)}
                        >
                            {(Object.keys(dashboardThemes) as DashboardThemeId[]).map(
                                (id) => (
                                    <DropdownMenuRadioItem key={id} value={id}>
                                        {dashboardThemes[id].name}
                                    </DropdownMenuRadioItem>
                                ),
                            )}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
                        <DropdownMenuRadioGroup
                            value={modePreference}
                            onValueChange={(v) =>
                                setModePreference(v as 'light' | 'dark' | 'system')
                            }
                        >
                            <DropdownMenuRadioItem value="light">
                                <Sun className="mr-2 size-3.5" /> Light
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="dark">
                                <Moon className="mr-2 size-3.5" /> Dark
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="system">
                                <Monitor className="mr-2 size-3.5" /> System
                            </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
