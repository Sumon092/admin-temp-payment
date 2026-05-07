import { cn } from '@/lib/utils';

/**
 * Border / radius / typography only — no vertical margin, no fixed height.
 * Use inside wrappers that already define label↔control spacing (`space-y-*`, `gap-*`).
 */
export const dashboardFieldShellClass = cn(
    'w-full rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-surface) px-3 text-(length:--dashboard-font-small) text-(--dashboard-text)',
    'outline-none placeholder:text-(--dashboard-muted)',
    'focus-visible:border-(--dashboard-primary) focus-visible:ring-2 focus-visible:ring-(--dashboard-primary)/25',
    'disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-(--dashboard-danger) aria-invalid:ring-2 aria-invalid:ring-(--dashboard-danger)/20',
);

/** Single-line inputs, native `<select>`, and `SelectTrigger` — locked `h-9`, no extra `mt-*` (pair with `Field` / `space-y-*`). */
export const dashboardFormControlClass = cn(
    dashboardFieldShellClass,
    'box-border h-9 max-h-9 min-h-0 py-0 leading-none',
);

/**
 * Label + control stacks with no wrapper gap (e.g. package form) — adds `mt-1` below the label.
 * Prefer `dashboardFormControlClass` + `space-y-*` on the parent when possible so selects and inputs align.
 */
export const dashboardFieldClass = cn(dashboardFormControlClass, 'mt-1');

/** @deprecated Use `dashboardFieldShellClass` — kept as alias for coupon/package textarea chrome. */
export const dashboardControlChromeClass = cn(dashboardFieldShellClass, 'mt-1');

/** Multi-line fields; include `mt-1` for label-without-gap stacks like package form. */
export const dashboardTextareaClass = cn(dashboardFieldShellClass, 'mt-1 min-h-[88px] resize-y py-2');

export const dashboardFieldErrorClass =
    'mt-1 text-(length:--dashboard-font-small) font-medium text-(--dashboard-danger)';
