import { adminUserInitials } from '@/components/admin/admin-user-badges';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { buttonVariants } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { avatarDisplaySrc } from '@/lib/avatar-display';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { Bell, LogOut, Palette, User } from 'lucide-react';

export function UserDropdown({
    collapsed,
    variant = 'sidebar',
    /** Avatar letter color; default matches sidebar active pill (ink on primary in light). */
    avatarForegroundClassName = 'text-[var(--dashboard-sidebar-active-fg)]',
}: {
    collapsed?: boolean;
    variant?: 'sidebar' | 'topbar';
    avatarForegroundClassName?: string;
}) {
    const user = usePage<PageProps>().props.auth.user;
    const avatarSrc = avatarDisplaySrc(user.avatar, user.updated_at);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                type="button"
                className={cn(
                    buttonVariants({
                        variant: 'ghost',
                        size: variant === 'topbar' ? 'sm' : 'default',
                    }),
                    variant === 'sidebar' &&
                        'h-10 w-full justify-start gap-2 px-2 text-[length:var(--dashboard-font-sidebar-item)] text-[var(--dashboard-sidebar-text)] hover:bg-[var(--dashboard-sidebar-hover)]',
                    variant === 'topbar' &&
                        'h-9 w-auto shrink-0 justify-start gap-2 px-1.5 text-[length:var(--dashboard-font-small)] text-[var(--dashboard-text)] hover:bg-[var(--dashboard-muted)]/12',
                    collapsed && variant === 'sidebar' && 'justify-center px-0',
                )}
                aria-label="User menu"
            >
                <Avatar className="size-8 shrink-0 rounded-full ring-1 ring-[var(--dashboard-border)]">
                    {avatarSrc ? (
                        <AvatarImage
                            key={avatarSrc}
                            src={avatarSrc}
                            alt=""
                            className="object-cover"
                        />
                    ) : null}
                    <AvatarFallback
                        className={cn(
                            'bg-[var(--dashboard-primary)] text-xs font-semibold',
                            avatarForegroundClassName,
                        )}
                    >
                        {adminUserInitials(user.name)}
                    </AvatarFallback>
                </Avatar>
                {!collapsed && variant === 'sidebar' && (
                    <span className="min-w-0 flex-1 truncate text-left text-sm">
                        {user.name}
                    </span>
                )}
                {variant === 'topbar' && (
                    <span className="hidden max-w-[9rem] truncate text-left sm:inline">
                        {user.name}
                    </span>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="font-normal">
                        <div className="truncate text-sm font-medium">{user.name}</div>
                        <div className="truncate text-xs text-muted-foreground">
                            {user.email}
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onClick={() => router.visit(route('profile.edit'))}
                    >
                        <User className="mr-2 size-4" />
                        Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() =>
                            router.visit(route('admin.settings.preferences'))
                        }
                    >
                        <Bell className="mr-2 size-4" />
                        Preferences
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() =>
                            router.visit(route('admin.settings.appearance'))
                        }
                    >
                        <Palette className="mr-2 size-4" />
                        Appearance
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onClick={() => router.post(route('logout'))}
                        variant="destructive"
                    >
                        <LogOut className="mr-2 size-4" />
                        Log out
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
