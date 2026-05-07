import { Button } from '@/components/ui/button';
import type { PageProps } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { LogOut } from 'lucide-react';

export function ImpersonationBanner() {
    const { impersonation, auth } = usePage<PageProps>().props;
    if (!impersonation?.active) {
        return null;
    }

    const adminLabel = impersonation.admin_name?.trim() || 'Admin';
    const memberName = auth.user?.name ?? 'Member';

    return (
        <div
            className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-(--dashboard-warning)/35 bg-(--dashboard-warning)/12 px-(--dashboard-gap-page-inline) py-2.5 text-(length:--dashboard-font-small) text-(--dashboard-text)"
            role="status"
        >
            <p>
                <span className="font-semibold text-(--dashboard-warning)">Viewing as member</span>
                <span className="text-(--dashboard-muted)"> — signed in as </span>
                <span className="font-medium text-(--dashboard-text)">{memberName}</span>
                <span className="text-(--dashboard-muted)"> (admin: {adminLabel})</span>
            </p>
            <Button
                type="button"
                size="sm"
                variant="outline"
                className="shrink-0 border-(--dashboard-warning)/50 bg-(--dashboard-card) text-(--dashboard-text) hover:bg-(--dashboard-warning)/15"
                onClick={() => router.post(route('impersonate.leave'))}
            >
                <LogOut className="mr-1.5 size-3.5" aria-hidden />
                Switch back to admin
            </Button>
        </div>
    );
}
