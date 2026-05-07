import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

const DEFAULT_MIN_VISIBLE_MS = 180;

export type UseInertiaVisitLoadingOptions = {
    /**
     * Keep the skeleton visible at least this long after a visit starts,
     * so fast responses are still noticeable (avoids sub-frame flashes).
     */
    minVisibleMs?: number;
};

/**
 * True while an Inertia visit is in flight (e.g. pagination, filters via router.get).
 * Uses visit depth so overlapping visits stay correct; enforces a minimum visible time.
 */
export function useInertiaVisitLoading(
    enabled: boolean,
    options?: UseInertiaVisitLoadingOptions,
): boolean {
    const minVisibleMs = options?.minVisibleMs ?? DEFAULT_MIN_VISIBLE_MS;
    const [inFlight, setInFlight] = useState(false);
    const depthRef = useRef(0);
    const sessionStartRef = useRef<number | null>(null);
    const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (!enabled) {
            return;
        }

        const clearHideTimeout = () => {
            if (hideTimeoutRef.current !== null) {
                clearTimeout(hideTimeoutRef.current);
                hideTimeoutRef.current = null;
            }
        };

        const scheduleHide = () => {
            clearHideTimeout();
            const started = sessionStartRef.current;
            if (started == null) {
                setInFlight(false);
                return;
            }
            const elapsed = Date.now() - started;
            const wait = Math.max(0, minVisibleMs - elapsed);
            hideTimeoutRef.current = setTimeout(() => {
                hideTimeoutRef.current = null;
                sessionStartRef.current = null;
                setInFlight(false);
            }, wait);
        };

        const offStart = router.on('start', () => {
            clearHideTimeout();
            depthRef.current += 1;
            if (depthRef.current === 1) {
                sessionStartRef.current = Date.now();
                setInFlight(true);
            }
        });

        const offFinish = router.on('finish', () => {
            depthRef.current = Math.max(0, depthRef.current - 1);
            if (depthRef.current === 0) {
                scheduleHide();
            }
        });

        return () => {
            clearHideTimeout();
            depthRef.current = 0;
            sessionStartRef.current = null;
            offStart();
            offFinish();
            setInFlight(false);
        };
    }, [enabled, minVisibleMs]);

    return enabled ? inFlight : false;
}
