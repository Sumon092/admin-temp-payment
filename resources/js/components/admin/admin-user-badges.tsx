import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AdminUserRow } from '@/types/admin';
import { Shield } from 'lucide-react';

export function adminUserInitials(name: string): string {
    return name
        .split(' ')
        .slice(0, 2)
        .map((p) => p.charAt(0))
        .join('')
        .toUpperCase();
}

export function formatAdminUserWhen(iso: string | null): string {
    if (!iso) {
        return '—';
    }
    try {
        return new Intl.DateTimeFormat(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(iso));
    } catch {
        return '—';
    }
}

export function formatAdminUserDateShort(iso: string | null): string {
    if (!iso) {
        return '—';
    }
    try {
        return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
            new Date(iso),
        );
    } catch {
        return '—';
    }
}

export function RoleBadge({ role }: { role: string }) {
    const isAdmin = role === 'admin';
    return (
        <Badge
            variant={isAdmin ? 'default' : 'secondary'}
            className="border-(--dashboard-border) font-semibold tracking-tight"
        >
            {isAdmin ? (
                <span className="inline-flex items-center gap-1">
                    <Shield className="h-3 w-3" strokeWidth={2} />
                    Admin
                </span>
            ) : (
                'User'
            )}
        </Badge>
    );
}

export function TypeBadge({ type }: { type: string }) {
    const t = type.toLowerCase();
    const variant =
        t === 'admin' ? 'default' : t === 'premium' ? 'secondary' : 'outline';
    return (
        <Badge variant={variant} className="font-medium">
            {type}
        </Badge>
    );
}

export function StatusPill({ status }: { status: AdminUserRow['status'] }) {
    const active = status === 'active';
    return (
        <span
            className={cn(
                'inline-flex items-center gap-0.5 rounded-full border px-1.5 py-px text-[8px] font-medium uppercase leading-none tracking-wide',
                active
                    ? 'border-(--dashboard-success)/40 bg-(--dashboard-success)/12 text-(--dashboard-success)'
                    : 'border-(--dashboard-danger)/35 bg-(--dashboard-danger)/10 text-(--dashboard-danger)',
            )}
        >
            <span
                className={cn(
                    'size-[3px] shrink-0 rounded-full',
                    active ? 'bg-(--dashboard-success)' : 'bg-(--dashboard-danger)',
                )}
            />
            {active ? 'Active' : 'Inactive'}
        </span>
    );
}
