import { AdminPageShell, AdminStatGrid, adminBreadcrumbs, adminToolbarButtonClass } from '@/components/admin/AdminPageShell';
import { AdminTablePagination } from '@/components/admin/AdminTablePagination';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { TransactionStatusVariant } from '@/types/admin';
import type { LaravelPaginator, PageProps } from '@/types';
import { cn } from '@/lib/utils';
import { usePage } from '@inertiajs/react';
import { Banknote, CreditCard, Download, ExternalLink, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

interface PaymentRow {
    id: number;
    reference: string;
    planName: string;
    amount: string;
    status: string;
    statusVariant: TransactionStatusVariant;
    method: string;
    paidAt: string;
}

interface BillingInvoiceRow {
    id: number;
    number: string;
    planName: string;
    status: string;
    statusVariant: TransactionStatusVariant;
    subtotal: string;
    amountPaid: string;
    discountAmount: string;
    promotionCode: string;
    billingReason: string;
    period: string;
    paidAt: string;
    hostedInvoiceUrl: string | null;
    invoicePdfUrl: string | null;
}

export interface BillingHistoryPageProps extends PageProps {
    billingHistory: {
        summary: {
            paymentsCount: number;
            invoicesCount: number;
            paidTotal: string;
            latestPaidAt: string;
        };
        payments: LaravelPaginator<PaymentRow>;
        invoices: LaravelPaginator<BillingInvoiceRow>;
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
    'overflow-hidden rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) shadow-(--dashboard-shadow-card) min-w-0';

export default function BillingHistory({ billingHistory }: BillingHistoryPageProps) {
    const { auth } = usePage<BillingHistoryPageProps>().props;
    const { summary, payments, invoices } = billingHistory;

    return (
        <AdminPageShell title="Billing history" breadcrumbs={[...adminBreadcrumbs('Billing history', auth.user)]}>
           

            <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
            >
                <AdminStatGrid
                    layout="threeEqual"
                    stats={[
                        {
                            label: 'Payments',
                            value: String(summary.paymentsCount),
                            hint: 'Captured and attempted charges',
                            icon: CreditCard,
                            accent: 'primary',
                        },
                        {
                            label: 'Invoices',
                            value: String(summary.invoicesCount),
                            hint: 'Generated invoices',
                            icon: FileText,
                            accent: 'info',
                        },
                        {
                            label: 'Paid total',
                            value: summary.paidTotal,
                            hint: `Latest paid ${summary.latestPaidAt}`,
                            icon: Banknote,
                            accent: 'success',
                        },
                    ]}
                />
            </motion.section>

            <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04, duration: 0.22 }}
                className={cn(cardClass)}
            >
                <div className="p-4 sm:p-5">
                    <SectionTitle title="Payments" hint="Every payment attempt recorded for your account." />
                </div>

                {payments.data.length === 0 ? (
                    <p className="px-5 pb-10 text-center text-(length:--dashboard-font-p) text-(--dashboard-muted) sm:px-6">
                        No payment history yet.
                    </p>
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-(--dashboard-border) bg-(--dashboard-muted-bg)/40 hover:bg-(--dashboard-muted-bg)/40">
                                    <TableHead className="text-(--dashboard-muted)">Reference</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Product</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Amount</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Method</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Status</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Paid at</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payments.data.map((row) => (
                                    <TableRow key={row.id} className="border-(--dashboard-border)">
                                        <TableCell className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-text)">
                                            {row.reference}
                                        </TableCell>
                                        <TableCell className="font-medium text-(--dashboard-primary)">
                                            {row.planName}
                                        </TableCell>
                                        <TableCell className="font-mono font-semibold tabular-nums text-(--dashboard-text)">
                                            {row.amount}
                                        </TableCell>
                                        <TableCell className="text-(--dashboard-muted)">{row.method}</TableCell>
                                        <TableCell>
                                            <StatusPill status={row.status} variant={row.statusVariant} />
                                        </TableCell>
                                        <TableCell className="font-mono text-(length:--dashboard-font-small) tabular-nums text-(--dashboard-text)">
                                            {row.paidAt}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <AdminTablePagination paginated={payments} pageParam="payments_page" variant="ledger" />
                    </>
                )}
            </motion.section>

            <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.22 }}
                className={cn(cardClass)}
            >
                <div className="p-4 sm:p-5">
                    <SectionTitle title="Invoices" hint="Invoices with quick actions to view or download." />
                </div>

                {invoices.data.length === 0 ? (
                    <p className="px-5 pb-10 text-center text-(length:--dashboard-font-p) text-(--dashboard-muted) sm:px-6">
                        No invoices available yet.
                    </p>
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-(--dashboard-border) bg-(--dashboard-muted-bg)/40 hover:bg-(--dashboard-muted-bg)/40">
                                    <TableHead className="text-(--dashboard-muted)">Invoice</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Product</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Reason</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Subtotal</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Discount</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Paid</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Promo</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Status</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Period</TableHead>
                                    <TableHead className="text-(--dashboard-muted)">Paid at</TableHead>
                                    <TableHead className="text-right text-(--dashboard-muted)">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {invoices.data.map((row) => (
                                    <TableRow key={row.id} className="border-(--dashboard-border)">
                                        <TableCell className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-text)">
                                            {row.number}
                                        </TableCell>
                                        <TableCell className="font-medium text-(--dashboard-primary)">
                                            {row.planName}
                                        </TableCell>
                                        <TableCell className="text-(--dashboard-muted)">{row.billingReason}</TableCell>
                                        <TableCell className="font-mono font-semibold tabular-nums text-(--dashboard-text)">
                                            {row.subtotal}
                                        </TableCell>
                                        <TableCell className="font-mono font-semibold tabular-nums text-(--dashboard-warning)">
                                            {row.discountAmount}
                                        </TableCell>
                                        <TableCell className="font-mono font-semibold tabular-nums text-(--dashboard-success)">
                                            {row.amountPaid}
                                        </TableCell>
                                        <TableCell className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                            {row.promotionCode}
                                        </TableCell>
                                        <TableCell>
                                            <StatusPill status={row.status} variant={row.statusVariant} />
                                        </TableCell>
                                        <TableCell className="text-(--dashboard-muted)">{row.period}</TableCell>
                                        <TableCell className="font-mono text-(length:--dashboard-font-small) tabular-nums text-(--dashboard-text)">
                                            {row.paidAt}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex w-max max-w-full flex-nowrap items-center justify-end gap-1.5 sm:gap-2">
                                                {row.hostedInvoiceUrl ? (
                                                    <a
                                                        href={row.hostedInvoiceUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className={cn(
                                                            adminToolbarButtonClass('muted'),
                                                            'inline-flex min-h-0 shrink-0 items-center gap-1 px-2 py-1 text-(length:--dashboard-font-small) sm:gap-1.5 sm:px-3 sm:py-2 sm:text-(length:--dashboard-font-button) h-7 sm:h-8',
                                                        )}
                                                    >
                                                        <ExternalLink className="size-3 shrink-0 sm:size-3.5" />
                                                        View
                                                    </a>
                                                ) : null}
                                                {row.invoicePdfUrl ? (
                                                    <a
                                                        href={row.invoicePdfUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className={cn(
                                                            adminToolbarButtonClass('muted'),
                                                            'inline-flex min-h-0 shrink-0 items-center gap-1 px-2 py-1 text-(length:--dashboard-font-small) sm:gap-1.5 sm:px-3 sm:py-2 sm:text-(length:--dashboard-font-button) h-7 sm:h-8',
                                                        )}
                                                    >
                                                        <Download className="size-3 shrink-0 sm:size-3.5" />
                                                        Download
                                                    </a>
                                                ) : (
                                                    <span
                                                        className={cn(
                                                            adminToolbarButtonClass('muted'),
                                                            'inline-flex h-7 min-h-0 shrink-0 cursor-not-allowed items-center gap-1 px-2 py-1 text-(length:--dashboard-font-small) opacity-50 sm:h-8 sm:gap-1.5 sm:px-3 sm:py-2 sm:text-(length:--dashboard-font-button)',
                                                        )}
                                                    >
                                                        PDF unavailable
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <AdminTablePagination paginated={invoices} pageParam="invoices_page" variant="ledger" />
                    </>
                )}
            </motion.section>
        </AdminPageShell>
    );
}
