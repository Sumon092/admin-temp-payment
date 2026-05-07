export type AdminUserRole = 'admin' | 'user';

/** Stored in `users.preferences` JSON; keys merged with server defaults. */
export type UserPreferences = {
    locale: string;
    week_starts_on: 'monday' | 'sunday';
    date_format: 'mdy' | 'dmy' | 'ymd';
    email_digest: boolean;
    security_alerts: boolean;
    billing_updates: boolean;
    product_updates: boolean;
    marketing: boolean;
};

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role: AdminUserRole;
    /** Mirrors Laravel `User::isAdmin()` (role or `ADMIN_EMAILS`). */
    is_admin: boolean;
    /** Profile image URL (OAuth) or `/storage/...` path from uploads. */
    avatar?: string | null;
    updated_at?: string;
    region?: string | null;
    timezone?: string | null;
    preferences?: UserPreferences | null;
}

export type ImpersonationSharedProps = {
    active: boolean;
    admin_name?: string | null;
};

/** Shared from Laravel `config/branding.php` and `.env` (BRANDING_*). */
export type AppBranding = {
    app_name: string;
    logo_url: string | null;
    favicon_url: string | null;
};

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    /** Stripe-LRI: mirrors `STRIPE_LRI_CREDIT_BASED` / `config('stripe-lri.credit_based')`. */
    creditBased?: boolean;
    auth: {
        user: User;
    };
    branding: AppBranding;
    impersonation?: ImpersonationSharedProps;
    errors?: Record<string, string>;
    flash?: {
        success?: string | null;
        error?: string | null;
    };
};

/** Laravel LengthAwarePaginator as serialized for Inertia. */
export interface LaravelPaginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    path: string;
    first_page_url: string | null;
    last_page_url: string | null;
    next_page_url: string | null;
    prev_page_url: string | null;
    links: Array<{ url: string | null; label: string; active: boolean }>;
}
