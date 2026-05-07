import { appToast } from '@/lib/app-toast';
import type { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

/**
 * Shows Laravel session flash messages as toasts on Inertia navigations (shared `flash` prop).
 */
export function InertiaFlashToasts() {
    const flash = usePage<PageProps>().props.flash;
    const lastShown = useRef<{ success?: string | null; error?: string | null }>({});

    useEffect(() => {
        const success = flash?.success ?? null;
        const error = flash?.error ?? null;

        if (!success && !error) {
            lastShown.current = {};

            return;
        }

        if (success && lastShown.current.success !== success) {
            lastShown.current.success = success;
            appToast(success, 'success');
        }

        if (error && lastShown.current.error !== error) {
            lastShown.current.error = error;
            appToast(error, 'error');
        }
    }, [flash?.success, flash?.error]);

    return null;
}
