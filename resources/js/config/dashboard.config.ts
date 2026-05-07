import type { AdminStatAccent } from '@/components/admin/AdminPageSection';
import type { LucideIcon } from 'lucide-react';
import { CircleDollarSign, PiggyBank, TrendingDown, TrendingUp } from 'lucide-react';

// ─── Account card ──────────────────────────────────────────────────────────
export const accountCardData = {
    name: 'Jamie Smith',
    balance: '$432,568',
    exp: '11/29',
    cvv: '232',
};

// ─── Finance stat cards (top row) ──────────────────────────────────────────
export type FinanceStatCardConfig = {
    id: string;
    title: string;
    value: string;
    trend: { value: string; positive: boolean };
    lastMonth: string;
    icon: LucideIcon;
    accent: AdminStatAccent;
};

export const financeStatCards: FinanceStatCardConfig[] = [
    {
        id: 'income',
        title: 'Total Income',
        value: '$42,560',
        trend: { value: '2.84%', positive: true },
        lastMonth: 'Last month $38,568',
        icon: CircleDollarSign,
        accent: 'primary',
    },
    {
        id: 'expenses',
        title: 'Total Expenses',
        value: '$28,358',
        trend: { value: '4.76%', positive: false },
        lastMonth: 'Last month $26,340',
        icon: TrendingDown,
        accent: 'danger',
    },
    {
        id: 'saving',
        title: 'Total Saving',
        value: '$14,202',
        trend: { value: '1.98%', positive: true },
        lastMonth: 'Last month $12,230',
        icon: PiggyBank,
        accent: 'success',
    },
];

// ─── Cashflow chart ────────────────────────────────────────────────────────
export type CashflowDataPoint = {
    month: string;
    income: number;
    expense: number;
};

export const cashflowChartData: CashflowDataPoint[] = [
    { month: 'Jan', income: 4500, expense: 3800 },
    { month: 'Feb', income: 2200, expense: 1800 },
    { month: 'Mar', income: 5100, expense: 4000 },
    { month: 'Apr', income: 3800, expense: 3200 },
    { month: 'May', income: 2600, expense: 2100 },
    { month: 'Jun', income: 3200, expense: 3600 },
    { month: 'Jul', income: 7500, expense: 5800 },
    { month: 'Aug', income: 9540, expense: 8230 },
    { month: 'Sep', income: 5400, expense: 4300 },
    { month: 'Oct', income: 3700, expense: 2900 },
    { month: 'Nov', income: 4100, expense: 3400 },
    { month: 'Dec', income: 5900, expense: 4600 },
];

// ─── Statistic chart ───────────────────────────────────────────────────────
export type StatisticCategory = {
    name: string;
    value: number;
    percent: number;
};

export const statisticExpenseData: StatisticCategory[] = [
    { name: 'Rent & Living', value: 12100, percent: 60 },
    { name: 'Groceries', value: 3000, percent: 15 },
    { name: 'Transportation', value: 2000, percent: 12 },
    { name: 'Utilities', value: 1600, percent: 8 },
    { name: 'Entertainment', value: 1400, percent: 5 },
];

export const statisticIncomeData: StatisticCategory[] = [
    { name: 'Salary', value: 25000, percent: 59 },
    { name: 'Freelance', value: 9000, percent: 21 },
    { name: 'Investments', value: 5000, percent: 12 },
    { name: 'Side Business', value: 2800, percent: 7 },
    { name: 'Other', value: 760, percent: 2 },
];

// ─── Legacy exports kept for any other consumers ───────────────────────────
export type StatWidgetConfig = {
    id: string;
    title: string;
    subtitle?: string;
    value: string;
    trend?: { value: string; positive?: boolean };
    icon: LucideIcon;
    variant?: 'default' | 'primary' | 'muted';
};

export type ProgressMiniConfig = {
    id: string;
    label: string;
    valueLabel: string;
    percent: number;
};

export type CategorySpendConfig = {
    label: string;
    amount: string;
    percent: number;
    colorVar: string;
};

export const dashboardChartPlaceholders: {
    id: string;
    title: string;
    subtitle: string;
    icon: LucideIcon;
}[] = [
    {
        id: 'c1',
        title: 'Cash flow',
        subtitle: 'Inflow vs outflow · last 6 months',
        icon: TrendingUp,
    },
];
