import type { LucideIcon } from 'lucide-react';
import {
    ArrowLeftRight,
    ClipboardList,
    Code2,
    Crown,
    FileText,
    History,
    KeyRound,
    RefreshCw,
    LayoutDashboard,
    Package,
    Shield,
    TicketPercent,
    Users,
} from 'lucide-react';

export type NavItem = {
    label: string;
    href?: string;
    routeName?: string;
    icon: LucideIcon;
    children?: NavItem[];
};

/** Shared workspace links as top-level sidebar items (no parent group). */
const workspaceNavItems: NavItem[] = [
    {
        label: 'Billing history',
        routeName: 'billing-history.index',
        icon: History,
    },
    {
        label: 'Pricing plans',
        routeName: 'pricing-plans.index',
        icon: Package,
    },
    {
        label: 'Subscription',
        routeName: 'subscription.index',
        icon: RefreshCw,
    },
    {
        label: 'API workspace',
        routeName: 'api.index',
        icon: Code2,
    },
];

/**
 * Primary sidebar navigation — all routable items use named Laravel routes.
 */
export const adminNavigation: NavItem[] = [
    {
        label: 'Admin dashboard',
        routeName: 'admin.dashboard',
        icon: LayoutDashboard,
    },
    ...workspaceNavItems,
    {
        label: 'Admin',
        icon: Shield,
        children: [
            {
                label: 'Users & access',
                routeName: 'admin.users.index',
                icon: Users,
            },
            {
                label: 'Account logs',
                routeName: 'admin.account-logs.index',
                icon: ClipboardList,
            },
            {
                label: 'Subscription packages',
                routeName: 'admin.packages.index',
                icon: Package,
            },
            {
                label: 'Manage coupons',
                routeName: 'admin.coupons.index',
                icon: TicketPercent,
            },
            {
                label: 'Transactions',
                routeName: 'admin.transactions.index',
                icon: ArrowLeftRight,
            },
            {
                label: 'Invoices',
                routeName: 'admin.invoices.index',
                icon: FileText,
            },
            {
                label: 'Premium customers',
                routeName: 'admin.premium-customers.index',
                icon: Crown,
            },
            {
                label: 'Credentials',
                routeName: 'admin.credentials.index',
                icon: KeyRound,
            },
        ],
    },
];

/** Non-admin: no admin billing, users, logs, credentials, or admin dashboard. */
export const userNavigation: NavItem[] = [
    {
        label: 'Overview',
        routeName: 'overview.index',
        icon: LayoutDashboard,
    },
    ...workspaceNavItems,
];

export function sidebarNavigationForRole(isAdmin: boolean): NavItem[] {
    return isAdmin ? adminNavigation : userNavigation;
}
