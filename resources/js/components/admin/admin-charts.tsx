import { cn } from '@/lib/utils';
import { useId } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

const C1 = 'var(--dashboard-chart-1)';
const C2 = 'var(--dashboard-chart-2)';
const C3 = 'var(--dashboard-chart-3)';
const C4 = 'var(--dashboard-chart-4)';
const PIE_COLORS = [C1, C2, C3, C4];

/** Compact area trend — matches dashboard chart aesthetic. */
export function AdminSparkArea({
    data,
    dataKey = 'v',
    labelKey = 'k',
    className,
}: {
    data: ReadonlyArray<{ k: string; v: number }>;
    dataKey?: string;
    labelKey?: string;
    className?: string;
}) {
    const gid = useId().replace(/:/g, '');
    const gradId = `admin-spark-${gid}`;

    return (
        <div className={cn('h-24 w-full min-w-32 overflow-hidden', className)}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 4, right: 2, left: -26, bottom: 0 }}>
                    <defs>
                        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--dashboard-primary)" stopOpacity={0.35} />
                            <stop offset="100%" stopColor="var(--dashboard-primary)" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <XAxis
                        dataKey={labelKey}
                        tick={{ fontSize: 10, fill: 'var(--dashboard-muted)' }}
                        tickMargin={2}
                        height={22}
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--dashboard-card)',
                            border: '1px solid var(--dashboard-border)',
                            borderRadius: 8,
                            fontSize: 12,
                        }}
                        labelStyle={{ color: 'var(--dashboard-muted)' }}
                    />
                    <Area
                        type="monotone"
                        dataKey={dataKey}
                        stroke="var(--dashboard-primary)"
                        strokeWidth={2}
                        fill={`url(#${gradId})`}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

/** Horizontal bars for categorical breakdowns. */
export function AdminMiniBarChart({
    data,
    className,
}: {
    data: { name: string; value: number }[];
    className?: string;
}) {
    return (
        <div className={cn('h-24 w-full min-w-[10rem]', className)}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ left: 4, right: 8, top: 2, bottom: 2 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--dashboard-border)" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis
                        type="category"
                        dataKey="name"
                        width={72}
                        tick={{ fontSize: 10, fill: 'var(--dashboard-muted)' }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <Tooltip
                        cursor={{ fill: 'var(--dashboard-muted)', opacity: 0.08 }}
                        content={({ active, payload }) => {
                            if (!active || !payload?.[0]) return null;
                            const p = payload[0].payload as { name: string; value: number };
                            return (
                                <div
                                    className="rounded-md border px-2 py-1 text-xs"
                                    style={{
                                        backgroundColor: 'var(--dashboard-card)',
                                        borderColor: 'var(--dashboard-border)',
                                        color: 'var(--dashboard-text)',
                                    }}
                                >
                                    {p.name}: {p.value}
                                </div>
                            );
                        }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={14}>
                        {data.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]!} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

/** Small donut for mix / share visuals. */
export function AdminMiniDonut({
    data,
    className,
}: {
    data: { name: string; value: number }[];
    className?: string;
}) {
    return (
        <div className={cn('mx-auto h-24 w-full max-w-[200px]', className)}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={28}
                        outerRadius={38}
                        paddingAngle={2}
                    >
                        {data.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]!} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--dashboard-card)',
                            border: '1px solid var(--dashboard-border)',
                            borderRadius: 8,
                            fontSize: 12,
                        }}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
