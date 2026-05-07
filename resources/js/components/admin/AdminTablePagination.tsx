import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';
import type { LaravelPaginator } from '@/types';

function pageHref(path: string, pageParam: string, page: number): string {
    try {
        const resolved = path.startsWith('http')
            ? new URL(path)
            : new URL(path.startsWith('/') ? path : `/${path}`, window.location.origin);
        const pathname = resolved.pathname;
        const params = new URLSearchParams(
            typeof window !== 'undefined' ? window.location.search : '',
        );
        params.set(pageParam, String(page));
        const qs = params.toString();
        return qs ? `${pathname}?${qs}` : pathname;
    } catch {
        return `${path}?${pageParam}=${page}`;
    }
}

function visiblePages(current: number, last: number): (number | 'ellipsis')[] {
    if (last <= 1) {
        return [];
    }
    if (last <= 7) {
        return Array.from({ length: last }, (_, i) => i + 1);
    }

    const pages: (number | 'ellipsis')[] = [1];
    if (current > 3) {
        pages.push('ellipsis');
    }

    const start = Math.max(2, current - 1);
    const end = Math.min(last - 1, current + 1);

    for (let page = start; page <= end; page++) {
        pages.push(page);
    }

    if (current < last - 2) {
        pages.push('ellipsis');
    }
    pages.push(last);

    return pages;
}

export function AdminTablePagination<T>({
    paginated,
    pageParam = 'page',
    className,
    variant = 'default',
}: {
    paginated: LaravelPaginator<T>;
    pageParam?: string;
    className?: string;
    variant?: 'default' | 'ledger';
}) {
    const { current_page, last_page, total, from, to, prev_page_url, next_page_url, path, per_page } =
        paginated;
    const pages = React.useMemo(
        () => visiblePages(current_page, last_page),
        [current_page, last_page],
    );

    if (total === 0) {
        return null;
    }

    const isLedger = variant === 'ledger';

    return (
        <nav
            className={cn(
                'flex flex-col items-center justify-between gap-3 rounded-b-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) px-4 py-3 sm:flex-row',
                className,
            )}
            aria-label="Pagination"
        >
            <div
                className={cn(
                    'flex max-w-full shrink-0 flex-row flex-nowrap items-center gap-2 overflow-x-auto [-webkit-overflow-scrolling:touch]',
                    isLedger ? 'sm:gap-3' : 'sm:gap-4',
                )}
            >
                {isLedger ? (
                    <p className="whitespace-nowrap text-(length:--dashboard-font-small) tabular-nums text-(--dashboard-muted)">
                        <span className="font-medium text-(--dashboard-text)">
                            {from ?? 0}-{to ?? 0}
                        </span>{' '}
                        of {total}
                    </p>
                ) : (
                    <p className="whitespace-nowrap text-(length:--dashboard-font-p) text-(--dashboard-muted)">
                        Showing{' '}
                        <span className="font-semibold tabular-nums text-(--dashboard-text)">
                            {from ?? 0}-{to ?? 0}
                        </span>{' '}
                        of{' '}
                        <span className="font-semibold tabular-nums text-(--dashboard-text)">{total}</span>
                    </p>
                )}
                <span className="inline-flex w-fit shrink-0 whitespace-nowrap rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-surface) px-2 py-1 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                    {per_page} / page
                </span>
            </div>

            {last_page > 1 ? (
                <div className="flex w-full min-w-0 max-w-full justify-center overflow-x-auto [-webkit-overflow-scrolling:touch] pb-0.5 sm:justify-end">
                    <div className="inline-flex shrink-0 flex-nowrap items-center gap-1.5">
                    {prev_page_url ? (
                        <Link
                            href={prev_page_url}
                            preserveScroll
                            className="inline-flex h-9 items-center gap-1 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-card) px-3 text-(length:--dashboard-font-small) font-medium text-(--dashboard-text) transition-colors hover:bg-(--dashboard-muted)/10"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Prev
                        </Link>
                    ) : (
                        <span className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) px-3 text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted) opacity-50">
                            <ChevronLeft className="h-4 w-4" />
                            Prev
                        </span>
                    )}

                    {pages.map((item, index) =>
                        item === 'ellipsis' ? (
                            <span key={`e-${index}`} className="px-1.5 text-sm text-(--dashboard-muted)">
                                …
                            </span>
                        ) : item === current_page ? (
                            <span
                                key={item}
                                className="inline-flex min-h-9 min-w-[2.25rem] items-center justify-center rounded-(--dashboard-radius-sm) bg-(--dashboard-primary) px-2.5 text-(length:--dashboard-font-small) font-medium text-(--dashboard-sidebar-active-fg) shadow-(--dashboard-shadow-card)"
                                aria-current="page"
                            >
                                {item}
                            </span>
                        ) : (
                            <Link
                                key={item}
                                href={pageHref(path, pageParam, item)}
                                preserveScroll
                                className="inline-flex min-h-9 min-w-[2.25rem] items-center justify-center rounded-(--dashboard-radius-sm) px-2.5 text-(length:--dashboard-font-small) font-medium text-(--dashboard-text) transition-colors hover:bg-(--dashboard-muted)/10"
                            >
                                {item}
                            </Link>
                        ),
                    )}

                    {next_page_url ? (
                        <Link
                            href={next_page_url}
                            preserveScroll
                            className="inline-flex h-9 items-center gap-1 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-card) px-3 text-(length:--dashboard-font-small) font-medium text-(--dashboard-text) transition-colors hover:bg-(--dashboard-muted)/10"
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </Link>
                    ) : (
                        <span className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) px-3 text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted) opacity-50">
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </span>
                    )}
                    </div>
                </div>
            ) : null}
        </nav>
    );
}
