import Modal from '@/Components/Modal';
import { AdminPageShell, AdminStatGrid, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { AdminTablePagination } from '@/components/admin/AdminTablePagination';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { TransactionStatusVariant } from '@/types/admin';
import type { LaravelPaginator, PageProps } from '@/types';
import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { AlertTriangle, CalendarDays, History, RefreshCw, Shield, Sparkles } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

interface ActiveSubscription {
    id: number;
    planName: string;
    price: string;
    paidAmount: string;
    credits: string;
    period: string;
    status: string;
    statusVariant: TransactionStatusVariant;
    accessUntil: string;
    canCancel: boolean;
    cancelScheduled: boolean;
}

interface HistoryRow {
    id: number;
    planName: string;
    billingCycle: string;
    type: string;
    price: string;
    paidAmount: string;
    credits: string;
    status: string;
    statusVariant: TransactionStatusVariant;
    accessUntil: string;
    startDate: string;
    endDate: string;
}

export interface SubscriptionPageProps extends PageProps {
    creditBased?: boolean;
    subscriptionCenter: {
        active: ActiveSubscription[];
        cancelNotice: { show: boolean; accessUntil: string };
        history: LaravelPaginator<HistoryRow>;
    };
}

function StatusPill({ status, variant }: { status: string; variant: TransactionStatusVariant }) {
    const styles: Record<TransactionStatusVariant, string> = {
        success:
            'bg-(--dashboard-success)/12 text-(--dashboard-success) ring-1 ring-(--dashboard-success)/30',
        warning:
            'bg-(--dashboard-warning)/12 text-(--dashboard-warning) ring-1 ring-(--dashboard-warning)/30',
        neutral: 'bg-(--dashboard-muted)/15 text-(--dashboard-muted) ring-1 ring-(--dashboard-border)',
        danger: 'bg-(--dashboard-danger)/12 text-(--dashboard-danger) ring-1 ring-(--dashboard-danger)/30',
    };

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md px-2 py-0.5 text-(length:--dashboard-font-small) font-semibold leading-none',
                styles[variant] ?? styles.neutral,
            )}
        >
            {status}
        </span>
    );
}

function SectionTitle({ title, hint }: { title: string; hint?: string }) {
    return (
        <div className="border-b border-(--dashboard-border) px-1 pb-3">
            <h2 className="text-(length:--dashboard-font-h4) font-semibold tracking-tight text-(--dashboard-text)">
                {title}
            </h2>
            {hint ? (
                <p className="mt-0.5 text-(length:--dashboard-font-p) text-(--dashboard-muted)">{hint}</p>
            ) : null}
        </div>
    );
}

const cardClass =
    'overflow-hidden rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) shadow-(--dashboard-card-shadow) min-w-0';

/** Section shells: uniform frame only — colored left rail is on inner cards (KPI + plan rows), not here. */
const panelSection = cardClass;

export default function Subscription({ subscriptionCenter }: SubscriptionPageProps) {
    const { auth, creditBased = false } = usePage<SubscriptionPageProps>().props;
    const { cancelNotice: initialNotice, history } = subscriptionCenter;
    const [active, setActive] = useState<ActiveSubscription[]>(() => subscriptionCenter.active);
    const [cancelNotice, setCancelNotice] = useState(initialNotice);
    const [modalRow, setModalRow] = useState<ActiveSubscription | null>(null);
    const [reason, setReason] = useState('');
    const [busy, setBusy] = useState(false);

    const activeCount = active.length;
    const histTotal = history.total;

    const statusMetric = useMemo(
        () =>
            cancelNotice.show
                ? { value: 'Ending', sub: `Access until ${cancelNotice.accessUntil}` }
                : { value: 'OK', sub: 'No cancellation scheduled' },
        [cancelNotice],
    );

    const openCancel = useCallback((row: ActiveSubscription) => {
        if (!row.canCancel) {
            return;
        }
        setModalRow(row);
        setReason('');
    }, []);

    const closeModal = useCallback(() => {
        setModalRow(null);
        setReason('');
    }, []);

    const confirmCancel = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            if (!modalRow || reason.trim() === '') {
                return;
            }
            setBusy(true);
            window.setTimeout(() => {
                setActive((prev) =>
                    prev.map((r) =>
                        r.id === modalRow.id
                            ? { ...r, cancelScheduled: true, status: 'Active (cancel scheduled)', statusVariant: 'warning' }
                            : r,
                    ),
                );
                setCancelNotice({ show: true, accessUntil: modalRow.accessUntil });
                setBusy(false);
                closeModal();
            }, 400);
        },
        [closeModal, modalRow, reason],
    );

    return (
        <AdminPageShell title="Subscription" breadcrumbs={[...adminBreadcrumbs('Subscription', auth.user)]}>


            <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
            >
                <AdminStatGrid
                    layout="threeEqual"
                    stats={[
                        {
                            label: 'Active',
                            value: String(activeCount),
                            hint: 'Subscriptions and purchases',
                            icon: Sparkles,
                            accent: 'primary',
                        },
                        {
                            label: 'History',
                            value: String(histTotal),
                            hint: 'Total records',
                            icon: History,
                            accent: 'info',
                        },
                        {
                            label: 'Status',
                            value: statusMetric.value,
                            hint: statusMetric.sub,
                            icon: Shield,
                            accent: 'success',
                        },
                    ]}
                />
            </motion.section>

            <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04, duration: 0.22 }}
                className={cn(panelSection)}
            >
                <div className="bg-transparent px-4 py-4 sm:px-5">
                    <SectionTitle title="Active subscriptions" hint="Current plans, billing, and access." />
                </div>

                <div className="p-4 pt-5 sm:px-5 sm:pb-5">
                    {active.length === 0 ? (
                        <p className="py-6 text-center text-(length:--dashboard-font-p) text-(--dashboard-muted)">
                            No active subscription yet.{' '}
                            <Link
                                href={route('pricing-plans.index')}
                                className="font-medium text-(--dashboard-primary) underline-offset-2 hover:underline"
                            >
                                Browse pricing plans
                            </Link>
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {active.map((row) => (
                                <div
                                    key={row.id}
                                    className="relative flex min-h-0 min-w-0 overflow-hidden rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-surface) pl-0 pr-4 py-4 sm:pr-5"
                                >
                                    <div
                                        aria-hidden
                                        className="pointer-events-none absolute left-0 top-[3%] bottom-[3%] z-1 w-0.5 rounded-(--dashboard-radius-card) bg-(--dashboard-primary)"
                                    />
                                    <div className="w-0.5 shrink-0" aria-hidden />
                                    <div className="min-w-0 flex-1 pl-(--dashboard-gap-card) pr-0">
                                        <div
                                            className={cn(
                                                'grid gap-4 sm:grid-cols-2 lg:items-center lg:gap-3',
                                                creditBased ? 'lg:grid-cols-8' : 'lg:grid-cols-7',
                                            )}
                                        >
                                            <div>
                                                <p className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wider text-(--dashboard-muted)">
                                                    Plan
                                                </p>
                                                <p className="mt-1 text-(length:--dashboard-font-h4) font-semibold tracking-tight text-(--dashboard-text)">
                                                    {row.planName}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wider text-(--dashboard-muted)">
                                                    Price
                                                </p>
                                                <p className="mt-1 font-mono font-semibold tabular-nums text-(--dashboard-text)">
                                                    {row.price}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wider text-(--dashboard-muted)">
                                                    Paid amount
                                                </p>
                                                <p className="mt-1 font-mono font-semibold tabular-nums text-(--dashboard-text)">
                                                    {row.paidAmount}
                                                </p>
                                            </div>
                                            {creditBased ? (
                                                <div>
                                                    <p className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wider text-(--dashboard-muted)">
                                                        Credits
                                                    </p>
                                                    <p className="mt-1 font-mono font-semibold tabular-nums text-(--dashboard-success)">
                                                        {row.credits}
                                                    </p>
                                                </div>
                                            ) : null}
                                            <div>
                                                <p className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wider text-(--dashboard-muted)">
                                                    Period
                                                </p>
                                                <p className="mt-1 text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)">
                                                    {row.period}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wider text-(--dashboard-muted)">
                                                    Status
                                                </p>
                                                <div className="mt-1.5">
                                                    <StatusPill status={row.status} variant={row.statusVariant} />
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wider text-(--dashboard-muted)">
                                                    Access until
                                                </p>
                                                <p className="mt-1 text-(length:--dashboard-font-small) font-medium tabular-nums text-(--dashboard-text)">
                                                    {row.accessUntil}
                                                </p>
                                            </div>
                                            <div className="flex items-end lg:justify-end">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => openCancel(row)}
                                                    disabled={!row.canCancel || row.cancelScheduled || busy}
                                                >
                                                    {row.cancelScheduled ? 'Cancel scheduled' : 'Cancel'}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {cancelNotice.show ? (
                    <div className="mx-4 mb-4 mt-1 rounded-(--dashboard-radius-card) border border-(--dashboard-warning)/40 bg-(--dashboard-warning)/10 px-4 py-3 sm:mx-5 sm:mb-5">
                        <div className="flex gap-3">
                            <AlertTriangle
                                className="mt-0.5 size-5 shrink-0 text-(--dashboard-warning)"
                                strokeWidth={2}
                                aria-hidden
                            />
                            <p className="text-(length:--dashboard-font-p) leading-relaxed text-(--dashboard-text)">
                                Canceled on schedule — access until {cancelNotice.accessUntil}. You will not be charged
                                again.
                            </p>
                        </div>
                    </div>
                ) : null}
            </motion.section>

            <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.22 }}
                className={cn(panelSection, 'overflow-hidden')}
            >
                <div className="bg-transparent px-4 py-4 sm:px-5">
                    <SectionTitle title="Subscription history" hint="Past cycles, amounts, and dates." />
                </div>

                {history.data.length === 0 ? (
                    <p className="px-5 pb-10 text-center text-(length:--dashboard-font-p) text-(--dashboard-muted) sm:px-6">
                        No subscription history yet.
                    </p>
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-(--dashboard-border) bg-(--dashboard-muted-bg)/40 hover:bg-(--dashboard-muted-bg)/40">
                                    <TableHead className="text-(--dashboard-muted)">Plan</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Billing</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Type</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Price</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Paid</TableHead>
                                    {creditBased ? <TableHead className="text-(--dashboard-muted)">Credits</TableHead> : null}
                                    <TableHead className="text-(--dashboard-muted)">Status</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Access</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Start</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">End</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {history.data.map((row) => (
                                    <TableRow key={row.id} className="border-(--dashboard-border)">
                                        <TableCell className="font-medium text-(--dashboard-primary)">{row.planName}</TableCell>
                                        <TableCell>
                                            <span className="inline-flex items-center gap-1.5 rounded-md border border-(--dashboard-border) bg-(--dashboard-muted-bg)/50 px-2 py-0.5 text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)">
                                                <CalendarDays className="size-3.5 text-(--dashboard-primary)" />
                                                {row.billingCycle}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <span className="inline-flex items-center gap-1.5 rounded-md border border-(--dashboard-border) bg-(--dashboard-muted-bg)/50 px-2 py-0.5 text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)">
                                                <RefreshCw className="size-3.5 text-(--dashboard-success)" />
                                                {row.type}
                                            </span>
                                        </TableCell>
                                        <TableCell className="font-mono font-semibold tabular-nums text-(--dashboard-text)">
                                            {row.price}
                                        </TableCell>
                                        <TableCell className="font-mono font-semibold tabular-nums text-(--dashboard-text)">
                                            {row.paidAmount}
                                        </TableCell>
                                        {creditBased ? (
                                            <TableCell className="font-mono font-semibold tabular-nums text-(--dashboard-text)">
                                                {row.credits}
                                            </TableCell>
                                        ) : null}
                                        <TableCell>
                                            <StatusPill status={row.status} variant={row.statusVariant} />
                                        </TableCell>
                                        <TableCell className="font-mono text-(length:--dashboard-font-small) tabular-nums text-(--dashboard-text)">
                                            {row.accessUntil}
                                        </TableCell>
                                        <TableCell className="font-mono text-(length:--dashboard-font-small) tabular-nums text-(--dashboard-muted)">
                                            {row.startDate}
                                        </TableCell>
                                        <TableCell className="font-mono text-(length:--dashboard-font-small) tabular-nums text-(--dashboard-muted)">
                                            {row.endDate}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <AdminTablePagination paginated={history} variant="ledger" />
                    </>
                )}
            </motion.section>

            <p className="text-center text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                Need another subscription?{' '}
                <Link
                    href={route('pricing-plans.index')}
                    className="font-medium text-(--dashboard-primary) underline-offset-2 hover:underline"
                >
                    View pricing plans
                </Link>
            </p>

            <Modal show={modalRow !== null} onClose={closeModal} maxWidth="md">
                <form onSubmit={confirmCancel} className="p-5 sm:p-6">
                    <div className="flex gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--dashboard-danger)/15 text-(--dashboard-danger)">
                            <AlertTriangle className="size-5" strokeWidth={2} aria-hidden />
                        </span>
                        <div className="min-w-0">
                            <h2 className="text-(length:--dashboard-font-h4) font-semibold tracking-tight text-(--dashboard-text)">
                                Cancel subscription?
                            </h2>
                            <p className="mt-1 text-(length:--dashboard-font-p) leading-relaxed text-(--dashboard-muted)">
                                {modalRow
                                    ? `${modalRow.planName} stays active until ${modalRow.accessUntil}. After that, it ends automatically and you are not charged again.`
                                    : 'Your subscription remains active until the current billing period ends.'}
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 rounded-(--dashboard-radius-card) border border-(--dashboard-warning)/35 bg-(--dashboard-warning)/10 px-4 py-3">
                        <p className="text-(length:--dashboard-font-p) leading-relaxed text-(--dashboard-text)">
                            This action schedules cancellation at period end; it does not remove access immediately.
                        </p>
                    </div>

                    <div className="mt-5">
                        <label htmlFor="sub-cancel-reason" className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)">
                            Why are you canceling? <span className="font-normal text-(--dashboard-muted)">(required)</span>
                        </label>
                        <textarea
                            id="sub-cancel-reason"
                            required
                            maxLength={2000}
                            rows={4}
                            value={reason}
                            onChange={(ev) => setReason(ev.target.value)}
                            placeholder="Briefly share your reason."
                            className={cn(
                                'mt-2 w-full rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-surface) px-3 py-2 text-(length:--dashboard-font-p) text-(--dashboard-text) shadow-none',
                                'placeholder:text-(--dashboard-muted) focus-visible:border-(--dashboard-primary) focus-visible:ring-2 focus-visible:ring-(--dashboard-primary)/25',
                            )}
                        />
                        <p className="mt-1.5 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                            {reason.length} / 2000
                        </p>
                    </div>

                    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" onClick={closeModal} size="sm" disabled={busy}>
                            Keep subscription
                        </Button>
                        <Button type="submit" size="sm" variant="destructive" disabled={busy || reason.trim() === ''}>
                            {busy ? 'Scheduling…' : 'Confirm cancel'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminPageShell>
    );
}
