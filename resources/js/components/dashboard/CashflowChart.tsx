import { cashflowChartData } from '@/config/dashboard.config';
import { useCSSVars } from '@/lib/use-css-vars';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

// Income bar — rounded top corners; fill via CSS style property (supports CSS vars)
function IncomeBar(props: Record<string, unknown>) {
    const { x, y, width, height } = props as {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    if (!height || height <= 0) return null;
    const r = Math.min(3, (width as number) / 2);
    const w = Math.max(0, (width as number) - 2);
    const xp = (x as number) + 1;
    return (
        <path
            d={`M${xp},${y + height} L${xp},${y + r} Q${xp},${y} ${xp + r},${y} L${xp + w - r},${y} Q${xp + w},${y} ${xp + w},${y + r} L${xp + w},${y + height} Z`}
            style={{ fill: 'var(--dashboard-primary)' }}
        />
    );
}

// Expense bar — rounded bottom corners (bar extends downward from 0)
function ExpenseBar(props: Record<string, unknown>) {
    const { x, y, width, height, sidebarBg } = props as {
        x: number;
        y: number;
        width: number;
        height: number;
        sidebarBg: string;
    };
    if (!height || height <= 0) return null;
    const r = Math.min(3, (width as number) / 2);
    const w = Math.max(0, (width as number) - 2);
    const xp = (x as number) + 1;
    return (
        <path
            d={`M${xp},${y} L${xp},${y + height - r} Q${xp},${y + height} ${xp + r},${y + height} L${xp + w - r},${y + height} Q${xp + w},${y + height} ${xp + w},${y + height - r} L${xp + w},${y} Z`}
            style={{ fill: sidebarBg || '#1a1a1a' }}
        />
    );
}

function formatTick(value: number) {
    if (value === 0) return '0';
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    return `${sign}${abs >= 1000 ? `${abs / 1000}K` : abs}`;
}

function CashflowTooltip({
    active,
    payload,
    label,
}: {
    active?: boolean;
    payload?: { name: string; value: number }[];
    label?: string;
}) {
    if (!active || !payload?.length) return null;
    return (
        <div
            style={{
                backgroundColor: 'var(--dashboard-card)',
                border: '1px solid var(--dashboard-border)',
                borderRadius: '8px',
                padding: '10px 14px',
                fontSize: '12px',
                boxShadow: 'var(--dashboard-card-shadow)',
            }}
        >
            <p
                style={{
                    color: 'var(--dashboard-text)',
                    fontWeight: 600,
                    marginBottom: '6px',
                }}
            >
                {label} 2025
            </p>
            {payload.map((entry) => (
                <div
                    key={entry.name}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '16px',
                        color: 'var(--dashboard-muted)',
                        marginBottom: '2px',
                    }}
                >
                    <span style={{ textTransform: 'capitalize' }}>{entry.name}</span>
                    <span style={{ color: 'var(--dashboard-text)', fontWeight: 500 }}>
                        ${Math.abs(entry.value).toLocaleString()}
                    </span>
                </div>
            ))}
        </div>
    );
}

// income positive, expense negative so bars mirror around 0
const chartData = cashflowChartData.map((d) => ({
    month: d.month,
    income: d.income,
    expense: -d.expense,
}));

export function CashflowChart({ className }: { className?: string }) {
    const [sidebarBg] = useCSSVars(['--dashboard-sidebar-bg']);

    return (
        <div
            className={cn(
                'rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) p-(--dashboard-gap-card) shadow-(--dashboard-card-shadow)',
                className,
            )}
        >
            {/* Header */}
            <div className="mb-4 flex items-start justify-between">
                <div>
                    <h3 className="text-base font-semibold text-(--dashboard-text)">Cashflow</h3>
                    <p className="mt-2 text-xs text-(--dashboard-muted)">Total Balance</p>
                    <p className="text-[clamp(1.35rem,2.5vw,1.75rem)] font-bold leading-tight tracking-tight text-(--dashboard-text)">
                        $432,568
                    </p>
                </div>
                <button
                    type="button"
                    className="flex items-center gap-1 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) px-3 py-1.5 text-xs text-(--dashboard-muted) transition-colors hover:bg-(--dashboard-muted)/10"
                >
                    This Year <ChevronDown className="size-3" />
                </button>
            </div>

            {/* Chart */}
            <ResponsiveContainer width="100%" height={220}>
                <BarChart
                    data={chartData}
                    barGap={2}
                    barCategoryGap="30%"
                    margin={{ left: -10, right: 4, top: 4, bottom: 0 }}
                >
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--dashboard-border)"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: 'var(--dashboard-muted)' }}
                    />
                    <YAxis
                        tickFormatter={formatTick}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: 'var(--dashboard-muted)' }}
                        domain={[-10000, 10000]}
                        ticks={[-10000, -5000, 0, 5000, 10000]}
                    />
                    <Tooltip
                        content={<CashflowTooltip />}
                        cursor={{ fill: 'var(--dashboard-muted)', opacity: 0.06 }}
                    />
                    <Bar
                        dataKey="income"
                        name="income"
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        shape={(p: any) => <IncomeBar {...p} />}
                        maxBarSize={28}
                    />
                    <Bar
                        dataKey="expense"
                        name="expense"
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        shape={(p: any) => <ExpenseBar {...p} sidebarBg={sidebarBg} />}
                        maxBarSize={28}
                    />
                </BarChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="mt-3 flex items-center gap-5 text-xs text-(--dashboard-muted)">
                <div className="flex items-center gap-1.5">
                    <span
                        className="inline-block size-2.5 rounded-full"
                        style={{ backgroundColor: 'var(--dashboard-primary)' }}
                    />
                    Income
                </div>
                <div className="flex items-center gap-1.5">
                    <span
                        className="inline-block size-2.5 rounded-sm"
                        style={{ backgroundColor: sidebarBg || '#1a1a1a' }}
                    />
                    Expense
                </div>
            </div>
        </div>
    );
}
