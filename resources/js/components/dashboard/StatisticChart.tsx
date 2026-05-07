import { statisticExpenseData, statisticIncomeData } from '@/config/dashboard.config';
import { useCSSVars } from '@/lib/use-css-vars';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const CHART_VARS = [
    '--dashboard-chart-1',
    '--dashboard-chart-2',
    '--dashboard-chart-3',
    '--dashboard-chart-4',
    '--dashboard-chart-5',
] as const;

function StatTooltip({
    active,
    payload,
}: {
    active?: boolean;
    payload?: { name: string; value: number }[];
}) {
    if (!active || !payload?.length) return null;
    return (
        <div
            style={{
                backgroundColor: 'var(--dashboard-card)',
                border: '1px solid var(--dashboard-border)',
                borderRadius: '8px',
                padding: '8px 12px',
                fontSize: '12px',
                boxShadow: 'var(--dashboard-card-shadow)',
            }}
        >
            <p style={{ color: 'var(--dashboard-text)', fontWeight: 500 }}>{payload[0].name}</p>
            <p style={{ color: 'var(--dashboard-muted)' }}>
                ${payload[0].value.toLocaleString()}
            </p>
        </div>
    );
}

export function StatisticChart({ className }: { className?: string }) {
    const [tab, setTab] = useState<'income' | 'expense'>('expense');
    const colors = useCSSVars(CHART_VARS);

    const data = tab === 'expense' ? statisticExpenseData : statisticIncomeData;
    const total = data.reduce((sum, d) => sum + d.value, 0);
    const totalLabel = tab === 'expense' ? 'Total Expenses' : 'Total Income';

    return (
        <div
            className={cn(
                'rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) p-(--dashboard-gap-card) shadow-(--dashboard-card-shadow)',
                className,
            )}
        >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-semibold text-(--dashboard-text)">Statistic</h3>
                <button
                    type="button"
                    className="flex items-center gap-1 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) px-3 py-1.5 text-xs text-(--dashboard-muted) transition-colors hover:bg-(--dashboard-muted)/10"
                >
                    This Month <ChevronDown className="size-3" />
                </button>
            </div>

            {/* Tabs */}
            <div className="mb-4 flex gap-4 border-b border-(--dashboard-border)">
                {(['income', 'expense'] as const).map((t) => (
                    <button
                        key={t}
                        type="button"
                        onClick={() => setTab(t)}
                        className={cn(
                            '-mb-px border-b-2 pb-2 text-sm capitalize transition-colors',
                            tab === t
                                ? 'border-(--dashboard-primary) font-semibold text-(--dashboard-text)'
                                : 'border-transparent text-(--dashboard-muted) hover:text-(--dashboard-text)',
                        )}
                    >
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                ))}
            </div>

            {/* Donut chart with centre label rendered inside the SVG */}
            <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                    <Pie
                        data={data}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={82}
                        startAngle={90}
                        endAngle={-270}
                        strokeWidth={0}
                    >
                        {data.map((_, i) => (
                            <Cell key={i} fill={colors[i] || '#888'} />
                        ))}
                    </Pie>
                    <Tooltip content={<StatTooltip />} />
                    <text
                        x="50%"
                        y="44%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        style={{ fill: 'var(--dashboard-muted)', fontSize: '11px' }}
                    >
                        {totalLabel}
                    </text>
                    <text
                        x="50%"
                        y="58%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        style={{
                            fill: 'var(--dashboard-text)',
                            fontSize: '15px',
                            fontWeight: 700,
                        }}
                    >
                        ${total.toLocaleString()}
                    </text>
                </PieChart>
            </ResponsiveContainer>

            {/* Category breakdown */}
            <div className="mt-1 space-y-2">
                {data.map((item, i) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                        <div className="flex min-w-0 items-center gap-2">
                            <span
                                className="size-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: colors[i] || '#888' }}
                            />
                            <span className="font-semibold text-(--dashboard-text)">
                                {item.percent}%
                            </span>
                            <span className="truncate text-(--dashboard-muted)">{item.name}</span>
                        </div>
                        <span className="ml-2 shrink-0 font-medium text-(--dashboard-text)">
                            ${item.value.toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
