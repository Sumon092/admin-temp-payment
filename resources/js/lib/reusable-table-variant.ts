export type TableVariant =
    | 'default'
    | 'finance'
    | 'colorful'
    | 'minimal'
    | 'bordered'
    | 'card';

export const reusableTableVariantShell: Record<
    TableVariant,
    { wrap: string; table: string; head: string; row: string }
> = {
    default: {
        wrap: 'rounded-[var(--dashboard-radius-md)] border border-[var(--dashboard-table-border)] bg-[var(--dashboard-card)]',
        table: '',
        head: 'border-b border-[var(--dashboard-border)] bg-[var(--dashboard-muted-bg)]',
        row: 'hover:bg-[var(--dashboard-table-row-hover)]',
    },
    finance: {
        wrap: 'rounded-[var(--dashboard-radius-md)] border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] shadow-[var(--dashboard-card-shadow)]',
        table: '',
        head: 'border-b border-[var(--dashboard-border)] bg-[var(--dashboard-muted-bg)]',
        row: 'hover:bg-[var(--dashboard-table-row-hover)]',
    },
    colorful: {
        wrap: 'rounded-[var(--dashboard-radius-md)] border-0 bg-[var(--dashboard-surface)] p-0.5 ring-1 ring-[var(--dashboard-primary)]/15',
        table: '',
        head: 'border-b border-[var(--dashboard-border)] bg-gradient-to-r from-[var(--dashboard-primary)]/12 to-[var(--dashboard-accent)]/12',
        row: 'odd:bg-[var(--dashboard-table-stripe)] hover:bg-[var(--dashboard-table-row-hover)]',
    },
    minimal: {
        wrap: 'rounded-[var(--dashboard-radius-md)] bg-transparent',
        table: '',
        head: 'border-b border-[var(--dashboard-border)] bg-[var(--dashboard-muted-bg)]',
        row: 'hover:bg-[var(--dashboard-muted)]/10',
    },
    bordered: {
        wrap: 'rounded-[var(--dashboard-radius-md)] border border-[var(--dashboard-border)] bg-[var(--dashboard-card)]',
        table: '',
        head: 'border-b border-[var(--dashboard-border)] bg-[var(--dashboard-muted-bg)]',
        row: 'border-b border-[var(--dashboard-table-border)] hover:bg-[var(--dashboard-table-row-hover)]',
    },
    card: {
        wrap: 'rounded-[var(--dashboard-radius-md)] border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] p-1 shadow-[var(--dashboard-card-shadow)]',
        table: '',
        head: 'border-b border-[var(--dashboard-border)] bg-[var(--dashboard-muted-bg)]',
        row: 'hover:bg-[var(--dashboard-table-row-hover)]',
    },
};
