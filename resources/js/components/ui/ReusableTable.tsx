import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { EmptyState } from '@/components/ui/EmptyState';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import {
    reusableTableVariantShell,
    type TableVariant,
} from '@/lib/reusable-table-variant';
import { useInertiaVisitLoading } from '@/lib/use-inertia-visit-loading';
import { cn } from '@/lib/utils';
import { MoreHorizontal, Search } from 'lucide-react';
import {
    useCallback,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

export type TableColumn<T> = {
    id: string;
    header: string;
    className?: string;
    sortable?: boolean;
    cell: (row: T) => ReactNode;
    /** For client-side string sort */
    sortValue?: (row: T) => string | number;
};

export type { TableVariant } from '@/lib/reusable-table-variant';

/** Search / text fields inside the table toolbar (with `filterSlot` or built-in search). */
export const reusableTableToolbarFieldClassName = cn(
    'h-9 rounded-[var(--dashboard-radius-sm)] border-[var(--dashboard-border)] bg-[var(--dashboard-card)] text-[length:var(--dashboard-font-small)] text-[var(--dashboard-text)] shadow-none',
    'hover:border-[var(--dashboard-border)]',
);

export function ReusableTable<T extends { id: string | number }>({
    columns,
    data,
    variant = 'default',
    searchable = true,
    searchPlaceholder = 'Search…',
    filterSlot,
    toolbarEnd,
    loading,
    /** When true (default), show the table skeleton during any Inertia visit (pagination, etc.). Set false if you drive `loading` manually only. */
    loadingFromInertia = true,
    /** Minimum time (ms) the inertia-driven overlay stays visible after a visit starts (fast requests still get a brief affordance). */
    skeletonMinVisibleMs = 180,
    emptyTitle = 'Nothing here yet',
    emptyDescription,
    getRowActions,
    className,
}: {
    columns: TableColumn<T>[];
    data: T[];
    variant?: TableVariant;
    searchable?: boolean;
    searchPlaceholder?: string;
    filterSlot?: ReactNode;
    /** Primary actions (e.g. Create) — aligned to the right inside the filter toolbar */
    toolbarEnd?: ReactNode;
    loading?: boolean;
    loadingFromInertia?: boolean;
    skeletonMinVisibleMs?: number;
    emptyTitle?: string;
    emptyDescription?: string;
    getRowActions?: (row: T) => { label: string; onSelect: () => void }[];
    className?: string;
}) {
    const inertiaVisitLoading = useInertiaVisitLoading(loadingFromInertia, {
        minVisibleMs: skeletonMinVisibleMs,
    });
    const showLoadingSkeleton = Boolean(loading) || inertiaVisitLoading;

    const [query, setQuery] = useState('');
    const [sort, setSort] = useState<{
        id: string;
        dir: 'asc' | 'desc';
    } | null>(null);

    const shell = reusableTableVariantShell[variant];

    const filtered = useMemo(() => {
        let rows = [...data];
        const q = query.trim().toLowerCase();
        if (q) {
            rows = rows.filter((row) =>
                columns.some((col) => {
                    const v = col.sortValue?.(row);
                    if (v === undefined) {
                        const node = col.cell(row);
                        return String(node).toLowerCase().includes(q);
                    }
                    return String(v).toLowerCase().includes(q);
                }),
            );
        }
        if (sort) {
            const col = columns.find((c) => c.id === sort.id);
            if (col?.sortable && col.sortValue) {
                rows.sort((a, b) => {
                    const av = col.sortValue!(a);
                    const bv = col.sortValue!(b);
                    const m = av < bv ? -1 : av > bv ? 1 : 0;
                    return sort.dir === 'asc' ? m : -m;
                });
            }
        }
        return rows;
    }, [data, query, columns, sort]);

    const toggleSort = useCallback((id: string) => {
        setSort((prev) => {
            if (!prev || prev.id !== id)
                return { id, dir: 'asc' };
            if (prev.dir === 'asc') return { id, dir: 'desc' };
            return null;
        });
    }, []);

    return (
        <div className={cn('space-y-4', className)}>
            {(searchable || filterSlot || toolbarEnd) && (
                <section
                    aria-label="Table filters"
                    className="rounded-[var(--dashboard-radius-md)] border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] p-[var(--dashboard-gap-card)]"
                >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                        <div className="flex min-w-0 flex-1 flex-wrap items-end gap-3">
                            {searchable ? (
                                <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
                                    <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                                    <Input
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder={searchPlaceholder}
                                        className={cn(
                                            reusableTableToolbarFieldClassName,
                                            'pl-9 text-[length:var(--dashboard-font-table)]',
                                        )}
                                        aria-label="Filter table"
                                    />
                                </div>
                            ) : null}
                            {filterSlot}
                        </div>
                        {toolbarEnd ? (
                            <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2 sm:ml-auto sm:w-auto">
                                {toolbarEnd}
                            </div>
                        ) : null}
                    </div>
                </section>
            )}

            <div
                className={cn(
                    'relative w-full min-w-0 overflow-x-auto [-webkit-overflow-scrolling:touch]',
                    shell.wrap,
                )}
                aria-busy={showLoadingSkeleton}
                aria-live="polite"
            >
                <div
                    className={cn(
                        'transition-[opacity,filter] duration-200 ease-in-out motion-reduce:transition-none',
                            showLoadingSkeleton
                            ? 'pointer-events-none select-none opacity-[0.44]'
                            : 'opacity-100',
                    )}
                >
                    <Table
                        className={cn(
                            'min-w-full text-[length:var(--dashboard-font-table)]',
                            shell.table,
                        )}
                    >
                        <TableHeader className={shell.head}>
                            <TableRow className="hover:bg-transparent">
                                {columns.map((col) => (
                                    <TableHead
                                        key={col.id}
                                        className={cn(
                                            'px-[var(--dashboard-table-cell-px)] py-[var(--dashboard-table-cell-py)] text-[length:var(--dashboard-font-label)] font-semibold text-[var(--dashboard-text)]',
                                            col.className,
                                        )}
                                    >
                                        {col.sortable ? (
                                            <button
                                                type="button"
                                                className="inline-flex items-center gap-1 font-semibold hover:text-[var(--dashboard-text)]"
                                                onClick={() => toggleSort(col.id)}
                                            >
                                                {col.header}
                                                {sort?.id === col.id
                                                    ? sort.dir === 'asc'
                                                        ? ' ↑'
                                                        : ' ↓'
                                                    : ''}
                                            </button>
                                        ) : (
                                            col.header
                                        )}
                                    </TableHead>
                                ))}
                                {getRowActions ? <TableHead className="w-10" /> : null}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={columns.length + (getRowActions ? 1 : 0)}
                                        className="py-12"
                                    >
                                        <EmptyState
                                            title={emptyTitle}
                                            description={emptyDescription}
                                        />
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((row) => (
                                    <TableRow
                                        key={String(row.id)}
                                        className={cn(
                                            'border-[var(--dashboard-table-border)] transition-colors',
                                            shell.row,
                                        )}
                                    >
                                        {columns.map((col) => (
                                            <TableCell
                                                key={col.id}
                                                className={cn(
                                                    'px-[var(--dashboard-table-cell-px)] py-[var(--dashboard-table-cell-py)]',
                                                    col.className,
                                                )}
                                            >
                                                {col.cell(row)}
                                            </TableCell>
                                        ))}
                                        {getRowActions ? (
                                            <TableCell className="w-10 text-right">
                                                <RowActionsMenu actions={getRowActions(row)} />
                                            </TableCell>
                                        ) : null}
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div
                    aria-hidden={!showLoadingSkeleton}
                    className={cn(
                        'absolute inset-0 z-[1] min-h-full min-w-full overflow-x-auto rounded-[var(--dashboard-radius-md)] bg-[var(--dashboard-card)]/45 transition-opacity duration-200 ease-in-out motion-reduce:transition-none [-webkit-overflow-scrolling:touch]',
                        showLoadingSkeleton
                            ? 'pointer-events-auto opacity-100'
                            : 'pointer-events-none opacity-0',
                    )}
                >
                    <TableSkeleton
                        embedded
                        columnCount={columns.length + (getRowActions ? 1 : 0)}
                        variant={variant}
                        rowCount={Math.min(8, Math.max(4, filtered.length || 6))}
                    />
                </div>
            </div>
        </div>
    );
}

function RowActionsMenu({
    actions,
}: {
    actions: { label: string; onSelect: () => void }[];
}) {
    if (!actions.length) return null;
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                type="button"
                className="inline-flex size-8 items-center justify-center rounded-md text-[var(--dashboard-muted)] hover:bg-[var(--dashboard-muted)]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dashboard-primary)]"
                aria-label="Row actions"
            >
                <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {actions.map((a) => (
                    <DropdownMenuItem key={a.label} onClick={a.onSelect}>
                        {a.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
