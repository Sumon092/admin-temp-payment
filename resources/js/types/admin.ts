import type { AdminUserRole, LaravelPaginator, PageProps } from '@/types';

export interface AdminUserRow {
    id: number;
    name: string;
    email: string;
    username: string | null;
    role: AdminUserRole;
    /** True when the row has admin privileges (`User::isAdmin()`), not only `role === 'admin'`. */
    is_admin: boolean;
    credits_used: number;
    remaining_credits: number;
    plan_credits: number;
    type: string;
    last_login_at: string | null;
    last_login_ip: string | null;
    status: 'active' | 'inactive';
    is_active: boolean;
    email_verified_at: string | null;
    subscribed_at: string | null;
    created_at: string;
    avatar: string | null;
}

export interface AdminUsersFilters {
    search: string;
    role: string;
    status: string;
    per_page: number;
}

export interface AdminUsersFilterOption {
    value: string;
    label: string;
}

export interface AdminUsersStats {
    totalUsers: number;
    activeUsers: number;
    newUsersThisWeek: number;
}

export interface AdminSignupTrendPoint {
    k: string;
    v: number;
}

export interface AdminCreditPackage {
    id: number;
    planName: string;
    planCredits: number;
    credits: number;
    expiresAt: string;
    planType: string;
}

export interface AdminCreditSummary {
    plan_credits: number;
    remaining_credits: number;
    credits_used: number;
}

export interface AdminRecentPurchase {
    id: number;
    planName: string;
    amount: string;
    status: string;
    paidAt: string;
}

export interface AdminCreditTransaction {
    id: number;
    type: 'credit' | 'debit';
    creditAmount: number;
    entryType: string;
    description: string;
    createdAt: string;
}

export interface AdminUserDetailPageProps extends PageProps {
    user: AdminUserRow;
    subscriptionCount: number;
    creditPackages: AdminCreditPackage[];
    creditSummary: AdminCreditSummary | null;
    recentPurchases: AdminRecentPurchase[];
    creditTransactions: AdminCreditTransaction[];
}

export interface AdminUsersPageProps extends PageProps {
    stats: AdminUsersStats;
    users: LaravelPaginator<AdminUserRow>;
    signupTrend: AdminSignupTrendPoint[];
    filters: AdminUsersFilters;
    filterOptions: {
        roles: AdminUsersFilterOption[];
        statuses: AdminUsersFilterOption[];
    };
}

export interface AccountLogRow {
    id: number;
    email: string;
    name: string;
    handle: string | null;
    removal_type: 'soft' | 'permanent';
    subject_user_id: number | null;
    created_at: string;
    admin_name: string;
}

export type TransactionStatusVariant = 'success' | 'warning' | 'neutral' | 'danger';

export interface TransactionRow {
    id: number;
    reference: string;
    customerName: string;
    customerEmail: string;
    customerHandle?: string | null;
    planName: string;
    type: string;
    invoiceNumber: string;
    invoiceReason: string;
    invoicePeriod: string;
    invoiceUrl?: string | null;
    invoicePdfUrl?: string | null;
    amount: string;
    amountReceived: string;
    method: string;
    status: string;
    statusVariant: TransactionStatusVariant;
    date: string;
    createdAt: string;
}

export interface InvoiceRow {
    id: number;
    number: string;
    customerName: string;
    customerEmail: string;
    customerHandle?: string | null;
    planName: string;
    status: string;
    statusVariant: TransactionStatusVariant;
    planPrice: string;
    discount: string;
    promoCode?: string | null;
    amountPaid: string;
    period: string;
    date: string;
    credits: number;
    viewUrl?: string | null;
    pdfUrl?: string | null;
}

export type PremiumPlanBilling = 'monthly' | 'yearly' | 'lifetime';

export interface PremiumInvoiceRow {
    id: number;
    number: string;
    customerName: string;
    customerEmail: string;
    customerHandle?: string | null;
    planBilling: PremiumPlanBilling;
    product: string;
    reason: string;
    subtotal: string;
    discount: string;
    paid: string;
    promoCode: string;
    invoiceStatus: string;
    invoiceStatusVariant: TransactionStatusVariant;
    period: string;
    paidAt: string;
    subscriptionStatus: string;
    subscriptionStatusVariant: TransactionStatusVariant;
    subscriptionScheduleLine: string;
    subscriptionScheduleSub: string | null;
    cancelReasonDetail: string | null;
    canViewCancelReason: boolean;
    cancellationReason: string | null;
    userId: number | null;
    userRole: AdminUserRole | null;
    userIsActive: boolean;
}

export interface PremiumFilterOption {
    value: string;
    label: string;
}
