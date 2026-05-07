import { cn } from '@/lib/utils';

type AccountCardProps = {
    name: string;
    balance: string;
    exp: string;
    cvv: string;
    className?: string;
};

export function AccountCard({ name, balance, exp, cvv, className }: AccountCardProps) {
    return (
        <div
            className={cn(
                'relative flex min-h-40 flex-col justify-between overflow-hidden rounded-(--dashboard-radius-card) p-(--dashboard-gap-card)',
                className,
            )}
            style={{ backgroundColor: 'var(--dashboard-sidebar-bg)' }}
        >
            {/* Decorative circles */}
            <div
                className="pointer-events-none absolute -right-8 -top-8 size-36 rounded-full opacity-20"
                style={{ backgroundColor: 'var(--dashboard-primary)' }}
                aria-hidden
            />
            <div
                className="pointer-events-none absolute -right-2 top-14 size-24 rounded-full opacity-10"
                style={{ backgroundColor: 'var(--dashboard-primary)' }}
                aria-hidden
            />

            {/* Name + toggle */}
            <div className="relative flex items-center justify-between">
                <span
                    className="text-xs font-semibold uppercase tracking-widest"
                    style={{ color: 'var(--dashboard-sidebar-bg-text)' }}
                >
                    {name}
                </span>
                {/* Toggle switch — "on" state */}
                <div
                    className="relative flex h-5 w-10 items-center rounded-full"
                    style={{ backgroundColor: 'var(--dashboard-primary)' }}
                    aria-label="Account active"
                >
                    <div className="absolute right-0.5 size-4 rounded-full bg-white shadow-sm" />
                </div>
            </div>

            {/* Balance */}
            <div className="relative mt-4">
                <p
                    className="mb-0.5 text-[10px] font-medium uppercase tracking-wider"
                    style={{
                        color: 'color-mix(in srgb, var(--dashboard-sidebar-bg-text) 82%, transparent)',
                    }}
                >
                    Balance
                </p>
                <p
                    className="text-[clamp(1.35rem,3vw,1.75rem)] font-bold leading-tight tracking-tight"
                    style={{ color: 'var(--dashboard-sidebar-bg-text)' }}
                >
                    {balance}
                </p>
            </div>

            {/* EXP / CVV */}
            <div
                className="relative mt-4 flex gap-5 text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--dashboard-sidebar-bg-text)' }}
            >
                <span>EXP {exp}</span>
                <span>CVV {cvv}</span>
            </div>
        </div>
    );
}
