import { AdminPageShell, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { PageProps } from '@/types';
import { appToast } from '@/lib/app-toast';
import { brandingInitialLetter } from '@/lib/branding-initial';
import { useForm, usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import { dashboardFormControlClass } from '@/lib/dashboard-form-field';
import { motion } from 'framer-motion';
import {
    CreditCard,
    Gift,
    ImageIcon,
    Info,
    KeyRound,
    Loader2,
    Lock,
    Mail,
    Package,
    Percent,
    Sparkles,
    Wand2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

function Field({
    label,
    required,
    children,
    className,
    hint,
}: {
    label: string;
    required?: boolean;
    children: React.ReactNode;
    className?: string;
    hint?: string;
}) {
    return (
        <div className={cn('min-w-0 space-y-1.5', className)}>
            <label className="flex items-baseline gap-1">
                <span className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted)">{label}</span>
                {required ? <span className="text-(length:--dashboard-font-small) text-(--dashboard-danger)">*</span> : null}
            </label>
            {children}
            {hint ? (
                <p className="text-(length:--dashboard-font-small) leading-relaxed text-(--dashboard-muted)">{hint}</p>
            ) : null}
        </div>
    );
}

function PasswordField({
    value,
    onChange,
    placeholder,
    id,
}: {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    id?: string;
}) {
    const [show, setShow] = useState(false);

    return (
        <div className="relative">
            <Input
                id={id}
                type={show ? 'text' : 'password'}
                autoComplete="new-password"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className={cn(dashboardFormControlClass, 'pr-16 font-mono text-(length:--dashboard-font-small)')}
            />
            <button
                type="button"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-(length:--dashboard-font-small) font-medium text-(--dashboard-muted) hover:bg-(--dashboard-muted-bg) hover:text-(--dashboard-text)"
                onClick={() => setShow((s) => !s)}
            >
                {show ? 'Hide' : 'Show'}
            </button>
        </div>
    );
}

function SavedSecretSuffix({ isSet, suffix }: { isSet: boolean; suffix: string | null | undefined }) {
    if (!isSet) {
        return null;
    }

    return (
        <p className="mt-1 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
            {suffix ? (
                <>
                    Saved secret ends with{' '}
                    <span className="font-mono font-medium text-(--dashboard-text)">{suffix}</span>
                </>
            ) : (
                <>A secret is stored (suffix not shown).</>
            )}
        </p>
    );
}

function CredentialPanel({
    icon: Icon,
    title,
    description,
    actions,
    children,
    footer,
    className,
    delay = 0,
    compact = false,
}: {
    icon: LucideIcon;
    title: string;
    description?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
    footer?: React.ReactNode;
    className?: string;
    delay?: number;
    compact?: boolean;
}) {
    return (
        <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
                'flex min-h-0 flex-col overflow-hidden rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) shadow-(--dashboard-shadow-card)',
                className,
            )}
        >
            <div
                className={cn(
                    'flex flex-wrap items-start justify-between border-b border-(--dashboard-border)',
                    compact ? 'gap-2.5 px-4 py-3' : 'gap-4 px-5 py-4',
                )}
            >
                <div className={cn('flex min-w-0', compact ? 'gap-2.5' : 'gap-3')}>
                    <div
                        className={cn(
                            'flex shrink-0 items-center justify-center border border-(--dashboard-border) bg-(--dashboard-muted-bg)/50 text-(--dashboard-muted)',
                            compact
                                ? 'size-8 rounded-lg'
                                : 'size-10 rounded-xl',
                        )}
                    >
                        <Icon
                            className={compact ? 'size-4' : 'size-[18px]'}
                            strokeWidth={1.75}
                            aria-hidden
                        />
                    </div>
                    <div className={cn('min-w-0', compact ? 'pt-px' : 'pt-0.5')}>
                        <h2
                            className={cn(
                                'font-semibold tracking-tight text-(--dashboard-text)',
                                compact
                                    ? 'text-(length:--dashboard-font-card-title)'
                                    : 'text-(length:--dashboard-font-h4)',
                            )}
                        >
                            {title}
                        </h2>
                        {description ? (
                            <p
                                className={cn(
                                    'text-(--dashboard-muted)',
                                    compact
                                        ? 'mt-0.5 line-clamp-2 text-(length:--dashboard-font-small) leading-snug'
                                        : 'mt-1 max-w-prose text-(length:--dashboard-font-p) leading-relaxed',
                                )}
                            >
                                {description}
                            </p>
                        ) : null}
                    </div>
                </div>
                {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
            </div>
            <div
                className={cn(
                    'flex flex-1 flex-col',
                    compact ? 'gap-3 px-4 py-3.5' : 'gap-5 px-5 py-5',
                )}
            >
                {children}
            </div>
            {footer ? (
                <div
                    className={cn(
                        'mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-(--dashboard-border) bg-transparent',
                        compact ? 'px-4 py-2.5' : 'px-5 py-3.5',
                    )}
                >
                    {footer}
                </div>
            ) : null}
        </motion.section>
    );
}

function TestActionButton() {
    return (
        <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 px-3 text-xs font-medium">
            <Wand2 className="size-3.5 text-(--dashboard-muted)" strokeWidth={2} />
            Test
        </Button>
    );
}

type CredentialForm = {
    google: {
        client_id: string;
        client_secret: string;
        client_secret_set: boolean;
        client_secret_suffix: string | null;
        redirect_uri: string;
    };
    stripe: {
        publishable_key: string;
        secret_key: string;
        secret_key_set: boolean;
        secret_key_suffix: string | null;
        webhook_secret: string;
        webhook_secret_set: boolean;
        webhook_secret_suffix: string | null;
    };
    mail: {
        mailer: string;
        host: string;
        port: string;
        username: string;
        password: string;
        password_set: boolean;
        password_suffix: string | null;
        encryption: string;
        from_address: string;
        from_name: string;
    };
    otp_mail: {
        host: string;
        port: string;
        username: string;
        password: string;
        password_set: boolean;
        password_suffix: string | null;
        encryption: string;
        from_address: string;
        from_name: string;
    };
    welcome: { enabled: boolean; credits: string };
    package_login: { enabled: boolean };
    pricing: { yearly_discount_percent: number };
    branding: {
        app_name: string;
        logo_url: string | null;
        favicon_url: string | null;
    };
};

type CredentialsPageProps = PageProps<{
    suggestedGoogleRedirectUri: string;
    credentialForm: CredentialForm;
}>;

export default function Credentials({ suggestedGoogleRedirectUri, credentialForm }: CredentialsPageProps) {
    const { branding: serverBranding } = usePage<PageProps>().props;
    const [google, setGoogle] = useState({
        client_id: '',
        client_secret: '',
        redirect_uri: suggestedGoogleRedirectUri,
    });
    const [stripe, setStripe] = useState({
        publishable_key: '',
        secret_key: '',
        webhook_secret: '',
    });
    const [mail, setMail] = useState({
        mailer: 'smtp',
        host: '',
        port: '465',
        username: '',
        password: '',
        encryption: 'ssl',
        from_address: '',
        from_name: '',
        password_set: false,
    });
    const [otpMail, setOtpMail] = useState({
        host: '',
        port: '465',
        username: '',
        password: '',
        encryption: 'ssl',
        from_address: '',
        from_name: '',
        password_set: false,
    });
    const [welcome, setWelcome] = useState({ enabled: false, credits: '200' });
    const [packageLogin, setPackageLogin] = useState({ enabled: false });
    const [pricing, setPricing] = useState({ yearly_discount_percent: '20' });
    const brandLogoInputRef = useRef<HTMLInputElement>(null);
    const brandFaviconInputRef = useRef<HTMLInputElement>(null);

    const brandingForm = useForm({
        app_name: credentialForm.branding.app_name,
        remove_logo: false,
        remove_favicon: false,
        logo: null as File | null,
        favicon: null as File | null,
    });

    const brandingSyncKey = `${credentialForm.branding.app_name}\0${credentialForm.branding.logo_url ?? ''}\0${credentialForm.branding.favicon_url ?? ''}`;

    useEffect(() => {
        brandingForm.clearErrors();
        brandingForm.setData('app_name', credentialForm.branding.app_name);
        brandingForm.setData('remove_logo', false);
        brandingForm.setData('remove_favicon', false);
        brandingForm.setData('logo', null);
        brandingForm.setData('favicon', null);
        if (brandLogoInputRef.current) {
            brandLogoInputRef.current.value = '';
        }
        if (brandFaviconInputRef.current) {
            brandFaviconInputRef.current.value = '';
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- sync when server props change after save
    }, [brandingSyncKey]);

    const pendingLogoPreview = useMemo(() => {
        const f = brandingForm.data.logo;
        return f ? URL.createObjectURL(f) : null;
    }, [brandingForm.data.logo]);

    const pendingFaviconPreview = useMemo(() => {
        const f = brandingForm.data.favicon;
        return f ? URL.createObjectURL(f) : null;
    }, [brandingForm.data.favicon]);

    useEffect(() => {
        return () => {
            if (pendingLogoPreview) {
                URL.revokeObjectURL(pendingLogoPreview);
            }
        };
    }, [pendingLogoPreview]);

    useEffect(() => {
        return () => {
            if (pendingFaviconPreview) {
                URL.revokeObjectURL(pendingFaviconPreview);
            }
        };
    }, [pendingFaviconPreview]);

    useEffect(() => {
        setGoogle({
            client_id: credentialForm.google.client_id,
            client_secret: '',
            redirect_uri: credentialForm.google.redirect_uri || suggestedGoogleRedirectUri,
        });
        setStripe({
            publishable_key: credentialForm.stripe.publishable_key,
            secret_key: '',
            webhook_secret: '',
        });
        setMail({
            mailer: credentialForm.mail.mailer,
            host: credentialForm.mail.host,
            port: credentialForm.mail.port,
            username: credentialForm.mail.username,
            password: '',
            encryption: credentialForm.mail.encryption,
            from_address: credentialForm.mail.from_address,
            from_name: credentialForm.mail.from_name,
            password_set: credentialForm.mail.password_set,
        });
        setOtpMail({
            host: credentialForm.otp_mail.host,
            port: credentialForm.otp_mail.port,
            username: credentialForm.otp_mail.username,
            password: '',
            encryption: credentialForm.otp_mail.encryption,
            from_address: credentialForm.otp_mail.from_address,
            from_name: credentialForm.otp_mail.from_name,
            password_set: credentialForm.otp_mail.password_set,
        });
        setWelcome(credentialForm.welcome);
        setPackageLogin(credentialForm.package_login);
        setPricing({ yearly_discount_percent: String(credentialForm.pricing.yearly_discount_percent) });
    }, [credentialForm, suggestedGoogleRedirectUri]);

    const effectiveLogoUrl = brandingForm.data.remove_logo
        ? null
        : (pendingLogoPreview ?? credentialForm.branding.logo_url ?? null);
    const effectiveFaviconUrl = brandingForm.data.remove_favicon
        ? null
        : (pendingFaviconPreview ?? credentialForm.branding.favicon_url ?? null);
    const previewInitial = brandingInitialLetter(brandingForm.data.app_name);

    const submitBranding = () => {
        // Use POST, not PATCH: multipart + PATCH commonly omits fields like app_name on PHP built-in server.
        brandingForm.post(route('admin.credentials.branding.update'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                if (brandLogoInputRef.current) {
                    brandLogoInputRef.current.value = '';
                }
                if (brandFaviconInputRef.current) {
                    brandFaviconInputRef.current.value = '';
                }
            },
        });
    };

    const flashDemo = (msg: string) => {
        appToast(msg, 'success');
    };

    return (
        <AdminPageShell title="Credentials" breadcrumbs={[...adminBreadcrumbs('Credentials')]}>
           

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-5">
                <CredentialPanel
                    icon={ImageIcon}
                    title="App branding"
                    compact
                    className="lg:col-span-12"
                    delay={0.01}
                    footer={
                        <Button
                            type="button"
                            size="sm"
                            disabled={brandingForm.processing}
                            onClick={() => submitBranding()}
                        >
                            {brandingForm.processing ? (
                                <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                            ) : (
                                <Lock className="size-3.5" strokeWidth={2} />
                            )}
                            Save
                        </Button>
                    }
                >
                    <div className="grid gap-5 lg:grid-cols-12">
                        <div className="lg:col-span-12">
                            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-(--dashboard-border) bg-(--dashboard-sidebar) px-3 py-2.5 text-(--dashboard-sidebar-text)">
                                {effectiveLogoUrl ? (
                                    <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-(--dashboard-border) bg-(--dashboard-card) p-0.5">
                                        <img
                                            key={effectiveLogoUrl}
                                            src={effectiveLogoUrl}
                                            alt=""
                                            className="max-h-full max-w-full object-contain"
                                            decoding="async"
                                        />
                                    </div>
                                ) : (
                                    <div
                                        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--dashboard-primary) text-sm font-bold text-(--dashboard-sidebar-active-fg)"
                                        aria-hidden
                                    >
                                        {previewInitial}
                                    </div>
                                )}
                                <p className="min-w-0 flex-1 truncate text-sm font-semibold leading-tight">
                                    {brandingForm.data.app_name.trim() || serverBranding.app_name || 'App name'}
                                </p>
                            </div>
                        </div>
                        <Field label="App display name" className="lg:col-span-4">
                            <Input
                                value={brandingForm.data.app_name}
                                onChange={(e) => brandingForm.setData('app_name', e.target.value)}
                                placeholder="Display name"
                                maxLength={120}
                                autoComplete="off"
                                className={cn(dashboardFormControlClass, brandingForm.errors.app_name && 'border-(--dashboard-danger)')}
                            />
                            {brandingForm.errors.app_name ? (
                                <p className="text-(length:--dashboard-font-small) text-(--dashboard-danger)">
                                    {brandingForm.errors.app_name}
                                </p>
                            ) : null}
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                            <div className="space-y-2.5 rounded-xl border border-(--dashboard-border) bg-(--dashboard-surface) p-3.5">
                                <p className="text-(length:--dashboard-font-small) font-semibold uppercase tracking-wide text-(--dashboard-muted)">
                                    Logo
                                </p>
                                {effectiveLogoUrl ? (
                                    <div className="flex max-w-xs items-center justify-center rounded-lg border border-(--dashboard-border) bg-(--dashboard-card) p-2.5">
                                        <img
                                            key={effectiveLogoUrl}
                                            src={effectiveLogoUrl}
                                            alt=""
                                            className="max-h-16 max-w-full object-contain"
                                            decoding="async"
                                        />
                                    </div>
                                ) : null}
                                <input
                                    ref={brandLogoInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                                    title="Image, max 5 MB"
                                    onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        brandingForm.setData('logo', f ?? null);
                                    }}
                                    className="w-full min-w-0 text-(length:--dashboard-font-small) file:mr-3 file:rounded-md file:border-0 file:bg-(--dashboard-primary)/15 file:px-3 file:py-1.5 file:font-medium file:text-(--dashboard-primary)"
                                />
                                {brandingForm.errors.logo ? (
                                    <p className="text-(length:--dashboard-font-small) text-(--dashboard-danger)">
                                        {brandingForm.errors.logo}
                                    </p>
                                ) : null}
                                {credentialForm.branding.logo_url ? (
                                    <label className="flex cursor-pointer items-center gap-2 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                        <input
                                            type="checkbox"
                                            className="rounded border-(--dashboard-border)"
                                            checked={brandingForm.data.remove_logo}
                                            onChange={(e) => brandingForm.setData('remove_logo', e.target.checked)}
                                        />
                                        Remove logo
                                    </label>
                                ) : null}
                            </div>
                            <div className="space-y-2.5 rounded-xl border border-(--dashboard-border) bg-(--dashboard-surface) p-3.5">
                                <p className="text-(length:--dashboard-font-small) font-semibold uppercase tracking-wide text-(--dashboard-muted)">
                                    Favicon
                                </p>
                                {effectiveFaviconUrl ? (
                                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-(--dashboard-border) bg-(--dashboard-card) p-0.5">
                                        <img
                                            key={effectiveFaviconUrl}
                                            src={effectiveFaviconUrl}
                                            alt=""
                                            className="max-h-full max-w-full object-contain"
                                            decoding="async"
                                        />
                                    </div>
                                ) : null}
                                <input
                                    ref={brandFaviconInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,.ico"
                                    title="ICO or image, max 1 MB"
                                    onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        brandingForm.setData('favicon', f ?? null);
                                    }}
                                    className="w-full min-w-0 text-(length:--dashboard-font-small) file:mr-3 file:rounded-md file:border-0 file:bg-(--dashboard-primary)/15 file:px-3 file:py-1.5 file:font-medium file:text-(--dashboard-primary)"
                                />
                                {brandingForm.errors.favicon ? (
                                    <p className="text-(length:--dashboard-font-small) text-(--dashboard-danger)">
                                        {brandingForm.errors.favicon}
                                    </p>
                                ) : null}
                                {credentialForm.branding.favicon_url ? (
                                    <label className="flex cursor-pointer items-center gap-2 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                        <input
                                            type="checkbox"
                                            className="rounded border-(--dashboard-border)"
                                            checked={brandingForm.data.remove_favicon}
                                            onChange={(e) => brandingForm.setData('remove_favicon', e.target.checked)}
                                        />
                                        Remove favicon
                                    </label>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </CredentialPanel>

                <CredentialPanel
                    icon={KeyRound}
                    title="Google OAuth"
                    description="OAuth client for Google sign-in."
                    className="lg:col-span-7"
                    delay={0.02}
                    actions={<TestActionButton />}
                    footer={
                        <Button type="button" size="sm" onClick={() => flashDemo('Demo: Google section saved.')}>
                            <Lock className="size-3.5" strokeWidth={2} />
                            Save
                        </Button>
                    }
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Client ID" required className="sm:col-span-2">
                            <Input
                                autoComplete="off"
                                value={google.client_id}
                                onChange={(e) => setGoogle((s) => ({ ...s, client_id: e.target.value }))}
                                placeholder="xxxx.apps.googleusercontent.com"
                                className={dashboardFormControlClass}
                            />
                        </Field>
                        <Field
                            label="Client secret"
                            required
                            className="sm:col-span-2"
                            hint="After a real save the input clears; the value stays stored."
                        >
                            <PasswordField
                                value={google.client_secret}
                                onChange={(v) => setGoogle((s) => ({ ...s, client_secret: v }))}
                                placeholder={
                                    credentialForm.google.client_secret_set
                                        ? 'Leave blank to keep current secret'
                                        : 'Paste client secret'
                                }
                            />
                            <SavedSecretSuffix
                                isSet={credentialForm.google.client_secret_set}
                                suffix={credentialForm.google.client_secret_suffix}
                            />
                        </Field>
                        <Field label="Redirect URI" required className="sm:col-span-2">
                            <Input
                                value={google.redirect_uri}
                                onChange={(e) => setGoogle((s) => ({ ...s, redirect_uri: e.target.value }))}
                                placeholder="https://yourapp.com/auth/google/callback"
                                className={cn(dashboardFormControlClass, 'font-mono text-(length:--dashboard-font-small)')}
                            />
                        </Field>
                    </div>
                </CredentialPanel>

                <CredentialPanel
                    icon={CreditCard}
                    title="Stripe"
                    description="Payment keys and webhook signing secret."
                    className="lg:col-span-5"
                    delay={0.04}
                    actions={<TestActionButton />}
                    footer={
                        <Button type="button" size="sm" onClick={() => flashDemo('Demo: Stripe section saved.')}>
                            <Lock className="size-3.5" strokeWidth={2} />
                            Save
                        </Button>
                    }
                >
                    <div className="grid gap-4">
                        <Field label="Publishable key" required>
                            <Input
                                className={cn(dashboardFormControlClass, 'font-mono text-(length:--dashboard-font-small)')}
                                value={stripe.publishable_key}
                                onChange={(e) => setStripe((s) => ({ ...s, publishable_key: e.target.value }))}
                                placeholder="pk_live_…"
                            />
                        </Field>
                        <Field label="Secret key" required>
                            <PasswordField
                                value={stripe.secret_key}
                                onChange={(v) => setStripe((s) => ({ ...s, secret_key: v }))}
                                placeholder={
                                    credentialForm.stripe.secret_key_set ? 'Leave blank to keep current secret' : 'sk_live_…'
                                }
                            />
                            <SavedSecretSuffix
                                isSet={credentialForm.stripe.secret_key_set}
                                suffix={credentialForm.stripe.secret_key_suffix}
                            />
                        </Field>
                        <Field label="Webhook secret" required>
                            <PasswordField
                                value={stripe.webhook_secret}
                                onChange={(v) => setStripe((s) => ({ ...s, webhook_secret: v }))}
                                placeholder={
                                    credentialForm.stripe.webhook_secret_set ? 'Leave blank to keep current secret' : 'whsec_…'
                                }
                            />
                            <SavedSecretSuffix
                                isSet={credentialForm.stripe.webhook_secret_set}
                                suffix={credentialForm.stripe.webhook_secret_suffix}
                            />
                        </Field>
                    </div>
                </CredentialPanel>

                <CredentialPanel
                    icon={Mail}
                    title="Mail"
                    description="Primary SMTP for transactional email."
                    className="lg:col-span-6"
                    delay={0.06}
                    actions={<TestActionButton />}
                    footer={
                        <Button type="button" size="sm" onClick={() => flashDemo('Demo: mail settings saved.')}>
                            <Lock className="size-3.5" strokeWidth={2} />
                            Save
                        </Button>
                    }
                >
                    <div className="grid gap-4 sm:grid-cols-6">
                        <Field label="Mailer" required className="sm:col-span-2">
                            <Select value={mail.mailer} onValueChange={(v) => setMail((m) => ({ ...m, mailer: v ?? 'smtp' }))}>
                                <SelectTrigger className={cn(dashboardFormControlClass, 'w-full min-w-0 justify-between')}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="smtp">SMTP</SelectItem>
                                    <SelectItem value="sendmail">Sendmail</SelectItem>
                                    <SelectItem value="log">Log</SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>
                        <Field label="Host" required className="sm:col-span-2">
                            <Input
                                className={dashboardFormControlClass}
                                value={mail.host}
                                onChange={(e) => setMail((m) => ({ ...m, host: e.target.value }))}
                            />
                        </Field>
                        <Field label="Port" required className="sm:col-span-2">
                            <Input
                                className={cn(dashboardFormControlClass, 'tabular-nums')}
                                value={mail.port}
                                onChange={(e) => setMail((m) => ({ ...m, port: e.target.value }))}
                            />
                        </Field>
                        <Field label="Username" required className="sm:col-span-3">
                            <Input
                                className={dashboardFormControlClass}
                                value={mail.username}
                                onChange={(e) => setMail((m) => ({ ...m, username: e.target.value }))}
                            />
                        </Field>
                        <Field label="Password" required className="sm:col-span-3">
                            <PasswordField
                                value={mail.password}
                                onChange={(v) => setMail((m) => ({ ...m, password: v }))}
                                placeholder={mail.password_set ? 'Leave blank to keep current password' : ''}
                            />
                            <SavedSecretSuffix isSet={mail.password_set} suffix={credentialForm.mail.password_suffix} />
                        </Field>
                        <Field label="Encryption" required className="sm:col-span-2">
                            <Select
                                value={mail.encryption}
                                onValueChange={(v) => setMail((m) => ({ ...m, encryption: v ?? 'ssl' }))}
                            >
                                <SelectTrigger className={cn(dashboardFormControlClass, 'w-full min-w-0 justify-between')}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ssl">SSL</SelectItem>
                                    <SelectItem value="tls">TLS</SelectItem>
                                    <SelectItem value="none">None</SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>
                        <Field label="From address" required className="sm:col-span-2">
                            <Input
                                className={dashboardFormControlClass}
                                value={mail.from_address}
                                onChange={(e) => setMail((m) => ({ ...m, from_address: e.target.value }))}
                            />
                        </Field>
                        <Field label="From name" required className="sm:col-span-2">
                            <Input
                                className={dashboardFormControlClass}
                                value={mail.from_name}
                                onChange={(e) => setMail((m) => ({ ...m, from_name: e.target.value }))}
                            />
                        </Field>
                    </div>
                </CredentialPanel>

                <CredentialPanel
                    icon={Lock}
                    title="OTP mail"
                    description="SMTP used only for verification codes."
                    className="lg:col-span-6"
                    delay={0.08}
                    actions={<TestActionButton />}
                    footer={
                        <Button type="button" size="sm" onClick={() => flashDemo('Demo: OTP mail saved.')}>
                            <Lock className="size-3.5" strokeWidth={2} />
                            Save
                        </Button>
                    }
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Host" required>
                            <Input
                                className={dashboardFormControlClass}
                                value={otpMail.host}
                                onChange={(e) => setOtpMail((m) => ({ ...m, host: e.target.value }))}
                            />
                        </Field>
                        <Field label="Port" required>
                            <Input
                                className={cn(dashboardFormControlClass, 'tabular-nums')}
                                value={otpMail.port}
                                onChange={(e) => setOtpMail((m) => ({ ...m, port: e.target.value }))}
                            />
                        </Field>
                        <Field label="Username" required>
                            <Input
                                className={dashboardFormControlClass}
                                value={otpMail.username}
                                onChange={(e) => setOtpMail((m) => ({ ...m, username: e.target.value }))}
                            />
                        </Field>
                        <Field label="Password" required>
                            <PasswordField
                                value={otpMail.password}
                                onChange={(v) => setOtpMail((m) => ({ ...m, password: v }))}
                                placeholder={otpMail.password_set ? 'Leave blank to keep current password' : ''}
                            />
                            <SavedSecretSuffix
                                isSet={otpMail.password_set}
                                suffix={credentialForm.otp_mail.password_suffix}
                            />
                        </Field>
                        <Field label="Encryption" required>
                            <Select
                                value={otpMail.encryption}
                                onValueChange={(v) => setOtpMail((m) => ({ ...m, encryption: v ?? 'ssl' }))}
                            >
                                <SelectTrigger className={cn(dashboardFormControlClass, 'w-full min-w-0 justify-between')}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ssl">SSL</SelectItem>
                                    <SelectItem value="tls">TLS</SelectItem>
                                    <SelectItem value="none">None</SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>
                        <Field label="From address" required>
                            <Input
                                className={dashboardFormControlClass}
                                value={otpMail.from_address}
                                onChange={(e) => setOtpMail((m) => ({ ...m, from_address: e.target.value }))}
                            />
                        </Field>
                        <Field label="From name" required className="sm:col-span-2">
                            <Input
                                className={dashboardFormControlClass}
                                value={otpMail.from_name}
                                onChange={(e) => setOtpMail((m) => ({ ...m, from_name: e.target.value }))}
                            />
                        </Field>
                    </div>
                </CredentialPanel>

                <CredentialPanel
                    icon={Gift}
                    title="Welcome credits"
                    description="Balance granted once after first sign-in."
                    className="h-full min-h-0 lg:col-span-4"
                    compact
                    delay={0.1}
                    footer={
                        <Button type="button" size="sm" className="h-8 px-3 text-xs" onClick={() => flashDemo('Demo: welcome credits saved.')}>
                            <Sparkles className="size-3.5" strokeWidth={2} />
                            Save
                        </Button>
                    }
                >
                    <div className="flex min-h-0 flex-col gap-3">
                        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-(--dashboard-border) bg-(--dashboard-surface) p-3">
                            <input
                                type="checkbox"
                                className="mt-0.5 size-3.5 shrink-0 rounded border-(--dashboard-border)"
                                checked={welcome.enabled}
                                onChange={(e) => setWelcome((w) => ({ ...w, enabled: e.target.checked }))}
                            />
                            <span className="min-w-0 space-y-0.5">
                                <span className="block text-(length:--dashboard-font-small) font-medium leading-snug text-(--dashboard-text)">
                                    Grant on first login
                                </span>
                                <span className="block text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                    Off leaves no welcome balance.
                                </span>
                            </span>
                        </label>
                        <Field label="Amount" required hint="0 skips the grant." className="min-w-0">
                            <Input
                                className={cn(dashboardFormControlClass, 'h-9 tabular-nums')}
                                inputMode="numeric"
                                value={welcome.credits}
                                onChange={(e) => setWelcome((w) => ({ ...w, credits: e.target.value }))}
                            />
                        </Field>
                    </div>
                </CredentialPanel>

                <CredentialPanel
                    icon={Percent}
                    title="Yearly discount"
                    description="Yearly tab badge (e.g. Save 20%)."
                    className="h-full min-h-0 lg:col-span-4"
                    compact
                    delay={0.11}
                    footer={
                        <Button type="button" size="sm" className="h-8 px-3 text-xs" onClick={() => flashDemo('Demo: pricing discount saved.')}>
                            <Sparkles className="size-3.5" strokeWidth={2} />
                            Save
                        </Button>
                    }
                >
                    <Field label="Percent" required hint="Integer 0–100." className="min-w-0">
                        <Input
                            className={cn(dashboardFormControlClass, 'h-9 tabular-nums')}
                            type="number"
                            min={0}
                            max={100}
                            step={1}
                            inputMode="numeric"
                            value={pricing.yearly_discount_percent}
                            onChange={(e) => setPricing((p) => ({ ...p, yearly_discount_percent: e.target.value }))}
                        />
                    </Field>
                </CredentialPanel>

                <CredentialPanel
                    icon={Package}
                    title="Package gate"
                    description="Require checkout before workspace access."
                    className="h-full min-h-0 lg:col-span-4"
                    compact
                    delay={0.12}
                    footer={
                        <Button type="button" size="sm" className="h-8 px-3 text-xs" onClick={() => flashDemo('Demo: package gate saved.')}>
                            <Sparkles className="size-3.5" strokeWidth={2} />
                            Save
                        </Button>
                    }
                >
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-(--dashboard-border) bg-(--dashboard-surface) p-3">
                        <input
                            type="checkbox"
                            className="mt-0.5 size-3.5 shrink-0 rounded border-(--dashboard-border)"
                            checked={packageLogin.enabled}
                            onChange={(e) => setPackageLogin((p) => ({ ...p, enabled: e.target.checked }))}
                        />
                        <span className="min-w-0 space-y-0.5">
                            <span className="block text-(length:--dashboard-font-small) font-medium leading-snug text-(--dashboard-text)">
                                Purchased package required
                            </span>
                            <span className="block text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                Plan picker until payment confirms.
                            </span>
                        </span>
                    </label>
                </CredentialPanel>
            </div>
        </AdminPageShell>
    );
}
