import { MobileSidebarTrigger } from '@/components/layout/MobileSidebar';
import { ThemeSwitcher } from '@/components/layout/ThemeSwitcher';
import { UserDropdown } from '@/components/layout/UserDropdown';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { Bell, CreditCard, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const STATIC_NOTIFICATIONS: {
    id: string;
    title: string;
    body: string;
    time: string;
    icon: typeof CreditCard;
}[] = [
    {
        id: '1',
        title: 'Payment received',
        body: 'Your workspace subscription was renewed successfully.',
        time: '2m ago',
        icon: CreditCard,
    },
    {
        id: '2',
        title: 'Security check',
        body: 'A new sign-in from Chrome on Linux was detected.',
        time: '1h ago',
        icon: ShieldCheck,
    },
    {
        id: '3',
        title: 'Product update',
        body: 'Charts and exports are faster in this release.',
        time: 'Yesterday',
        icon: Sparkles,
    },
];

export function Topbar({
    title,
    className,
    scrollTop = 0,
}: {
    title: string;
    className?: string;
    /** Main column scroll offset; used to lighten the bar so content reads through while scrolling. */
    scrollTop?: number;
}) {
    const scrolled = scrollTop > 6;

    return (
        <header
            className={cn(
                'sticky top-0 z-30 flex shrink-0 flex-col gap-2 border-b border-(--dashboard-border) px-(--dashboard-gap-page) py-3 text-(--dashboard-text) backdrop-blur-md transition-[background-color,backdrop-filter] duration-200 ease-out',
                scrolled
                    ? 'bg-(--dashboard-card)/45 supports-backdrop-filter:bg-(--dashboard-card)/30 backdrop-blur-lg'
                    : 'bg-(--dashboard-card)/95 supports-backdrop-filter:bg-(--dashboard-card)/80 backdrop-blur-md',
                className,
            )}
        >
            <div className="flex flex-wrap items-center gap-3">
                <MobileSidebarTrigger />
                <div className="min-w-0 flex-1">
                    <motion.h1
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="truncate text-[length:var(--dashboard-font-h3)] font-semibold tracking-tight"
                    >
                        {title}
                    </motion.h1>
                </div>
                <div className="ml-auto flex items-center gap-1 sm:gap-2">
                    <div className="relative hidden min-w-[12rem] max-w-xs lg:block">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                        <Input
                            type="search"
                            placeholder="Search…"
                            className="h-9 rounded-full border-[var(--dashboard-border)] bg-[var(--dashboard-surface)] pl-9 text-[length:var(--dashboard-font-small)]"
                            aria-label="Search"
                        />
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            type="button"
                            className={cn(
                                buttonVariants({
                                    variant: 'ghost',
                                    size: 'icon',
                                }),
                                'relative rounded-full',
                            )}
                            aria-label="Notifications"
                        >
                            <Bell className="size-4" />
                            <span
                                className="absolute right-1.5 top-1.5 size-2 rounded-full bg-[var(--dashboard-danger)] ring-2 ring-[var(--dashboard-card)]"
                                aria-hidden
                            />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            sideOffset={8}
                            className="w-[min(100vw-2rem,20rem)] p-0"
                        >
                            <div className="border-b border-[var(--dashboard-border)] px-3 py-2.5">
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel className="p-0 text-sm font-semibold text-[var(--dashboard-text)]">
                                        Notifications
                                    </DropdownMenuLabel>
                                </DropdownMenuGroup>
                                <p className="mt-0.5 text-[length:var(--dashboard-font-small)] text-[var(--dashboard-muted)]">
                                    Static preview — wire to your backend later.
                                </p>
                            </div>
                            <div className="max-h-72 overflow-y-auto p-1">
                                {STATIC_NOTIFICATIONS.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <DropdownMenuItem
                                            key={item.id}
                                            className="cursor-default flex-col items-start gap-1 rounded-md px-2.5 py-2.5 focus:bg-[var(--dashboard-muted)]/12"
                                            onClick={(e) => e.preventDefault()}
                                        >
                                            <div className="flex w-full gap-2">
                                                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-[var(--dashboard-muted)]/15 text-[var(--dashboard-primary)]">
                                                    <Icon className="size-4" aria-hidden />
                                                </span>
                                                <div className="min-w-0 flex-1 text-left">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <span className="text-sm font-medium text-[var(--dashboard-text)]">
                                                            {item.title}
                                                        </span>
                                                        <span className="shrink-0 text-[length:var(--dashboard-font-small)] text-[var(--dashboard-muted)]">
                                                            {item.time}
                                                        </span>
                                                    </div>
                                                    <p className="text-[length:var(--dashboard-font-small)] leading-snug text-[var(--dashboard-muted)]">
                                                        {item.body}
                                                    </p>
                                                </div>
                                            </div>
                                        </DropdownMenuItem>
                                    );
                                })}
                            </div>
                            <DropdownMenuSeparator className="bg-[var(--dashboard-border)]" />
                            <div className="p-1">
                                <DropdownMenuItem className="cursor-pointer justify-center text-sm font-medium text-[var(--dashboard-primary)] focus:bg-[var(--dashboard-muted)]/12 focus:text-[var(--dashboard-primary)]">
                                    Mark all as read (demo)
                                </DropdownMenuItem>
                            </div>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <ThemeSwitcher />
                    <div className="lg:hidden">
                        <UserDropdown
                            variant="topbar"
                            avatarForegroundClassName="text-[var(--dashboard-primary-foreground)]"
                        />
                    </div>
                </div>
            </div>
        </header>
    );
}
