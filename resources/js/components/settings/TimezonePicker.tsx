import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboardFieldErrorClass } from '@/lib/dashboard-form-field';
import {
    formatUtcOffsetLabel,
    timezoneOffsetSubtitle,
    utcOffsetMinutesEast,
} from '@/lib/timezone-offset';
import { cn } from '@/lib/utils';
import { Popover } from '@base-ui/react/popover';
import { ChevronDown, Search } from 'lucide-react';
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

export type TimezoneRow = {
    id: string;
    offsetLabel: string;
    offsetMinutes: number;
};

function buildRows(ids: readonly string[], at: Date): TimezoneRow[] {
    return [...ids]
        .map((id) => ({
            id,
            offsetLabel: formatUtcOffsetLabel(id, at),
            offsetMinutes: utcOffsetMinutesEast(id, at),
        }))
        .sort((a, b) => {
            if (a.offsetMinutes !== b.offsetMinutes) {
                return a.offsetMinutes - b.offsetMinutes;
            }
            return a.id.localeCompare(b.id);
        });
}

function rowMatchesQuery(row: TimezoneRow, q: string): boolean {
    if (!q) return true;
    const n = q.trim().toLowerCase();
    if (!n) return true;
    const hay = `${row.id} ${row.id.replace(/_/g, ' ')} ${row.offsetLabel}`.toLowerCase();
    return hay.includes(n);
}

export function TimezonePicker({
    id,
    value,
    onChange,
    timezones,
    invalid,
    errorText,
    hintText,
    triggerClassName,
}: {
    id: string;
    value: string;
    onChange: (tz: string) => void;
    timezones: readonly string[];
    invalid?: boolean;
    errorText?: string;
    hintText?: string;
    triggerClassName?: string;
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const searchRef = useRef<HTMLInputElement>(null);
    const selectedRef = useRef<HTMLButtonElement>(null);
    const at = useMemo(() => new Date(), []);

    const rows = useMemo(
        () => buildRows(timezones, at),
        [timezones, at],
    );

    const filtered = useMemo(
        () => rows.filter((r) => rowMatchesQuery(r, query)),
        [rows, query],
    );

    const triggerOffsetSubtitle = useMemo(
        () => timezoneOffsetSubtitle(value, at),
        [value, at],
    );

    const handleOpenChange = useCallback((next: boolean) => {
        setOpen(next);
        if (!next) setQuery('');
    }, []);

    useEffect(() => {
        if (open) {
            const t = window.setTimeout(() => searchRef.current?.focus(), 0);
            return () => window.clearTimeout(t);
        }
    }, [open]);

    useEffect(() => {
        if (open && selectedRef.current) {
            selectedRef.current.scrollIntoView({ block: 'nearest' });
        }
    }, [open, value, filtered.length]);

    return (
        <div className="space-y-2">
            <Label
                htmlFor={id}
                className="text-(length:--dashboard-font-label) text-(--dashboard-text)"
            >
                Timezone
            </Label>
            <Popover.Root open={open} onOpenChange={handleOpenChange}>
                <Popover.Trigger
                    id={id}
                    type="button"
                    aria-haspopup="listbox"
                    aria-invalid={invalid ? true : undefined}
                    className={cn(
                        'box-border flex h-auto min-h-9 w-full min-w-0 items-center justify-between gap-2 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-card) px-3 py-2 text-left text-(length:--dashboard-font-small) leading-snug text-(--dashboard-text) shadow-none outline-none transition-[color,box-shadow,border-color] select-none hover:border-(--dashboard-primary)/35 hover:bg-(--dashboard-card) focus-visible:border-(--dashboard-primary) focus-visible:ring-2 focus-visible:ring-(--dashboard-primary)/25 disabled:cursor-not-allowed disabled:opacity-50 aria-expanded:border-(--dashboard-primary)/40 aria-expanded:ring-2 aria-expanded:ring-(--dashboard-primary)/15 aria-invalid:border-(--dashboard-danger) aria-invalid:ring-2 aria-invalid:ring-(--dashboard-danger)/20',
                        triggerClassName,
                    )}
                >
                    <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                        <span className="w-full truncate font-medium">{value}</span>
                        {triggerOffsetSubtitle ? (
                            <span className="w-full truncate text-(--dashboard-muted)">
                                {triggerOffsetSubtitle}
                            </span>
                        ) : null}
                    </span>
                    <ChevronDown
                        className="size-4 shrink-0 text-(--dashboard-muted)"
                        strokeWidth={2}
                        aria-hidden
                    />
                </Popover.Trigger>
                <Popover.Portal>
                    <Popover.Positioner
                        side="bottom"
                        align="start"
                        sideOffset={4}
                        className="isolate z-50 outline-none"
                    >
                        <Popover.Popup
                            className={cn(
                                'w-(--anchor-width) min-w-[min(100vw-2rem,22rem)] origin-(--transform-origin) rounded-(--dashboard-radius-md) border border-(--dashboard-border) bg-(--dashboard-card) p-2 text-(--dashboard-text) shadow-(--dashboard-card-shadow) outline-none',
                                'data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95',
                                'data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
                            )}
                        >
                            <div className="mb-2 flex items-center gap-2 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-bg) px-2">
                                <Search
                                    className="size-3.5 shrink-0 text-(--dashboard-muted)"
                                    strokeWidth={2}
                                    aria-hidden
                                />
                                <Input
                                    ref={searchRef}
                                    type="search"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search by city, region, or UTC offset…"
                                    autoComplete="off"
                                    aria-label="Search timezones"
                                    className="h-9 border-0 bg-transparent px-0 text-(length:--dashboard-font-small) text-(--dashboard-text) shadow-none placeholder:text-(--dashboard-muted) focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                                />
                            </div>
                            <div
                                role="listbox"
                                aria-label="Timezones"
                                className="max-h-64 overflow-y-auto overscroll-contain rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-bg) p-0.5"
                            >
                                {filtered.length === 0 ? (
                                    <p className="px-2 py-6 text-center text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                        No matches. Try another name or offset.
                                    </p>
                                ) : (
                                    filtered.map((row) => {
                                        const selected = row.id === value;
                                        return (
                                            <button
                                                key={row.id}
                                                ref={selected ? selectedRef : undefined}
                                                type="button"
                                                role="option"
                                                aria-selected={selected}
                                                onClick={() => {
                                                    onChange(row.id);
                                                    setOpen(false);
                                                }}
                                                className={cn(
                                                    'flex w-full min-w-0 items-center justify-between gap-2 rounded-(--dashboard-radius-sm) px-2 py-1.5 text-left text-(length:--dashboard-font-small) outline-none transition-colors',
                                                    selected
                                                        ? 'bg-(--dashboard-primary)/10 text-(--dashboard-text)'
                                                        : 'text-(--dashboard-text) hover:bg-(--dashboard-surface)',
                                                )}
                                            >
                                                <span className="min-w-0 flex-1 truncate font-medium">
                                                    {row.id}
                                                </span>
                                                <span className="shrink-0 tabular-nums text-(--dashboard-muted)">
                                                    {row.offsetLabel || '—'}
                                                </span>
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </Popover.Popup>
                    </Popover.Positioner>
                </Popover.Portal>
            </Popover.Root>
            {errorText ? (
                <p className={dashboardFieldErrorClass}>{errorText}</p>
            ) : hintText ? (
                <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                    {hintText}
                </p>
            ) : null}
        </div>
    );
}
