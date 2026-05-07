import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
    reusableTableVariantShell,
    type TableVariant,
} from '@/lib/reusable-table-variant';

const skeletonBarWidths = [
    'max-w-[72%]',
    'max-w-[56%]',
    'max-w-[88%]',
    'max-w-[48%]',
    'max-w-[64%]',
] as const;

/** Very light placeholder fill (no pulse — calmer next to real table content). */
const barClass =
    'h-3.5 min-h-3.5 w-full rounded-[var(--dashboard-radius-sm)] bg-[var(--dashboard-muted)]/10';

export type TableSkeletonProps = {
    /** Total columns to render (include an extra column when the real table has row actions). */
    columnCount: number;
    rowCount?: number;
    variant?: TableVariant;
    /** Mirrors the filter toolbar above `ReusableTable` when search / filters / toolbar actions exist. */
    showToolbar?: boolean;
    /**
     * When true, renders only the skeleton table (no outer spacing, no toolbar block).
     * Use inside `ReusableTable` overlay so layout does not swap with the real toolbar.
     */
    embedded?: boolean;
    className?: string;
};

function SkeletonTableGrid({
    safeColumns,
    safeRows,
    shell,
}: {
    safeColumns: number;
    safeRows: number;
    shell: (typeof reusableTableVariantShell)[TableVariant];
}) {
    const columnIndices = Array.from({ length: safeColumns }, (_, i) => i);
    const rowIndices = Array.from({ length: safeRows }, (_, i) => i);

    return (
        <Table
            className={cn(
                'min-w-full text-[length:var(--dashboard-font-table)]',
                shell.table,
            )}
        >
            <TableHeader className={shell.head}>
                <TableRow className="border-[var(--dashboard-table-border)] hover:bg-transparent">
                    {columnIndices.map((colIndex) => (
                        <TableHead
                            key={colIndex}
                            className="min-w-[5rem] px-[var(--dashboard-table-cell-px)] py-[var(--dashboard-table-cell-py)]"
                        >
                            <div
                                className={cn(
                                    barClass,
                                    skeletonBarWidths[colIndex % skeletonBarWidths.length],
                                )}
                            />
                        </TableHead>
                    ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {rowIndices.map((rowIndex) => (
                    <TableRow
                        key={rowIndex}
                        className={cn(
                            'border-[var(--dashboard-table-border)]',
                            shell.row,
                        )}
                    >
                        {columnIndices.map((colIndex) => (
                            <TableCell
                                key={colIndex}
                                className="min-w-[5rem] px-[var(--dashboard-table-cell-px)] py-[var(--dashboard-table-cell-py)]"
                            >
                                <div
                                    className={cn(
                                        barClass,
                                        skeletonBarWidths[
                                            (colIndex + rowIndex + 1) %
                                                skeletonBarWidths.length
                                        ],
                                    )}
                                />
                            </TableCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

export function TableSkeleton({
    columnCount,
    rowCount = 6,
    variant = 'default',
    showToolbar = false,
    embedded = false,
    className,
}: TableSkeletonProps) {
    const safeColumns = Math.max(1, Math.floor(columnCount));
    const safeRows = Math.max(1, Math.floor(rowCount));
    const shell = reusableTableVariantShell[variant];

    if (embedded) {
        return (
            <div className={cn('w-full min-w-0', className)} role="presentation">
                <SkeletonTableGrid
                    safeColumns={safeColumns}
                    safeRows={safeRows}
                    shell={shell}
                />
            </div>
        );
    }

    return (
        <div
            className={cn('space-y-4', className)}
            role="status"
            aria-busy="true"
            aria-label="Loading table"
        >
            {showToolbar ? (
                <section
                    aria-hidden
                    className="rounded-[var(--dashboard-radius-md)] border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] p-[var(--dashboard-gap-card)]"
                >
                    <div
                        className="h-9 max-w-xs rounded-[var(--dashboard-radius-sm)] bg-[var(--dashboard-muted)]/10"
                        aria-hidden
                    />
                </section>
            ) : null}

            <div
                className={cn(
                    'w-full min-w-0 overflow-x-auto [-webkit-overflow-scrolling:touch]',
                    shell.wrap,
                )}
            >
                <SkeletonTableGrid
                    safeColumns={safeColumns}
                    safeRows={safeRows}
                    shell={shell}
                />
            </div>
        </div>
    );
}
