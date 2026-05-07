import { AccountCard } from '@/components/dashboard/AccountCard';
import { CashflowChart } from '@/components/dashboard/CashflowChart';
import { StatisticChart } from '@/components/dashboard/StatisticChart';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ResponsiveContainer } from '@/components/ui/ResponsiveContainer';
import {
    ReusableTable,
    type TableColumn,
} from '@/components/ui/ReusableTable';
import { adminStatAccentIconWrap } from '@/components/admin/AdminPageSection';
import {
    accountCardData,
    financeStatCards,
    type FinanceStatCardConfig,
} from '@/config/dashboard.config';
import AdminLayout from '@/layouts/AdminLayout';
import type { DashboardTransaction } from '@/types/dashboard';
import { cn } from '@/lib/utils';
import { Head } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, ChevronDown, SlidersHorizontal } from 'lucide-react';

// ─── Finance stat card ─────────────────────────────────────────────────────

function FinanceStatCard({ title, value, trend, lastMonth, icon: Icon, accent }: FinanceStatCardConfig) {
    return (
        <div className="flex h-full flex-col rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) p-(--dashboard-gap-card) shadow-(--dashboard-card-shadow)">
            <div className="relative mb-1.5 shrink-0">
                <p className="pr-11 text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted)">
                    {title}
                </p>
                <span
                    className={cn(
                        'absolute top-0 right-0 flex size-8 items-center justify-center rounded-(--dashboard-radius-sm)',
                        adminStatAccentIconWrap[accent],
                    )}
                    aria-hidden
                >
                    <Icon className="size-3.5" strokeWidth={2} />
                </span>
            </div>
            <p className="text-[clamp(1.35rem,2.5vw,1.75rem)] font-bold leading-tight tracking-tight text-(--dashboard-text)">
                {value}
            </p>
            <div className="mt-2 flex items-center gap-2">
                <span
                    className={cn(
                        'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium',
                        trend.positive
                            ? 'bg-(--dashboard-success)/15 text-(--dashboard-success)'
                            : 'bg-(--dashboard-danger)/15 text-(--dashboard-danger)',
                    )}
                >
                    {trend.positive ? (
                        <ArrowUpRight className="size-3" aria-hidden />
                    ) : (
                        <ArrowDownRight className="size-3" aria-hidden />
                    )}
                    {trend.value}
                </span>
            </div>
            <p className="mt-auto pt-2 text-(length:--dashboard-font-small) text-(--dashboard-muted)">{lastMonth}</p>
        </div>
    );
}

// ─── Transaction table columns ─────────────────────────────────────────────

const transactionColumns: TableColumn<DashboardTransaction>[] = [
    {
        id: 'name',
        header: 'Name',
        sortable: true,
        sortValue: (r) => r.name,
        cell: (r) => (
            <span className="font-semibold text-(--dashboard-text)">{r.name}</span>
        ),
    },
    {
        id: 'type',
        header: 'Type',
        sortable: true,
        sortValue: (r) => r.type,
        cell: (r) => r.type,
    },
    {
        id: 'date',
        header: 'Date',
        sortable: true,
        sortValue: (r) => r.date,
        cell: (r) => r.date,
    },
    {
        id: 'time',
        header: 'Time',
        sortable: false,
        cell: (r) => r.time,
    },
    {
        id: 'amount',
        header: 'Amount',
        sortable: true,
        sortValue: (r) => r.amount,
        cell: (r) => (
            <span className="font-medium text-(--dashboard-text)">{r.amount}</span>
        ),
    },
    {
        id: 'note',
        header: 'Note',
        sortable: false,
        className: 'max-w-[220px]',
        cell: (r) => (
            <span className="block truncate text-(--dashboard-muted)">{r.note}</span>
        ),
    },
    {
        id: 'status',
        header: 'Status',
        sortable: true,
        sortValue: (r) => r.status,
        cell: (r) => (
            <StatusBadge
                variant={
                    r.status === 'completed'
                        ? 'success'
                        : r.status === 'pending'
                          ? 'warning'
                          : 'danger'
                }
            >
                {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
            </StatusBadge>
        ),
    },
];

// ─── Page ──────────────────────────────────────────────────────────────────

export default function DashboardIndex({
    transactions,
}: {
    transactions: DashboardTransaction[];
}) {
    return (
        <AdminLayout
            title="Admin dashboard"
            breadcrumbs={[
                { label: 'Admin', href: route('admin.dashboard') },
                { label: 'Overview' },
            ]}
        >
            <Head title="Admin dashboard" />

            <ResponsiveContainer className="space-y-(--dashboard-gap-section)">
                {/* Row 1 — Account card + 3 finance stat cards */}
                <div className="grid grid-cols-1 gap-(--dashboard-gap-grid) sm:grid-cols-2 xl:grid-cols-4">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                    >
                        <AccountCard
                            name={accountCardData.name}
                            balance={accountCardData.balance}
                            exp={accountCardData.exp}
                            cvv={accountCardData.cvv}
                            className="h-full"
                        />
                    </motion.div>

                    {financeStatCards.map((card, i) => (
                        <motion.div
                            key={card.id}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: (i + 1) * 0.06, duration: 0.25 }}
                        >
                            <FinanceStatCard {...card} />
                        </motion.div>
                    ))}
                </div>

                {/* Row 2 — Cashflow chart + Statistic chart */}
                <div className="grid grid-cols-1 gap-(--dashboard-gap-grid) lg:grid-cols-3">
                    <motion.div
                        className="lg:col-span-2"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1, duration: 0.3 }}
                    >
                        <CashflowChart className="h-full" />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.18, duration: 0.3 }}
                    >
                        <StatisticChart className="h-full" />
                    </motion.div>
                </div>

                {/* Row 3 — Recent Transactions */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.24, duration: 0.3 }}
                >
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-(length:--dashboard-font-h5) font-semibold text-(--dashboard-text)">
                            Recent Transactions
                        </h2>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                className="flex items-center gap-1 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) px-3 py-1.5 text-xs text-(--dashboard-muted) transition-colors hover:bg-(--dashboard-muted)/10"
                            >
                                This Month
                                <ChevronDown className="size-3" aria-hidden />
                            </button>
                            <button
                                type="button"
                                className="flex size-8 items-center justify-center rounded-(--dashboard-radius-sm) border border-(--dashboard-border) text-(--dashboard-muted) transition-colors hover:bg-(--dashboard-muted)/10"
                                aria-label="Filter transactions"
                            >
                                <SlidersHorizontal className="size-3.5" />
                            </button>
                        </div>
                    </div>

                    <ReusableTable
                        variant="finance"
                        columns={transactionColumns}
                        data={transactions}
                        searchPlaceholder="Search transactions…"
                    />
                </motion.div>
            </ResponsiveContainer>
        </AdminLayout>
    );
}
