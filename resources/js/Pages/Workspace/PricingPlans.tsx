import { AdminPageShell, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { PageProps } from '@/types';
import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    Calendar,
    CheckCircle2,
    Gem,
    Infinity,
    Layers,
    RefreshCw,
    Sparkles,
    Sprout,
    TrendingUp,
    Users,
    Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

type PlanType = 'monthly' | 'yearly' | 'lifetime';

interface PlanFeature {
    name: string;
    description?: string | null;
}

interface PlanCard {
    product_id: number;
    product_name: string;
    product_description?: string | null;
    credit_limit?: number;
    stripe_price_id: string;
    plan_type: PlanType;
    nickname?: string | null;
    currency: string;
    amount: number;
    type: string;
    interval?: string | null;
    interval_count?: number | null;
    features: PlanFeature[];
}

interface CurrentSubscription {
    id: number;
    type: string;
    status: string;
    plan_type?: string | null;
    stripe_price_id?: string | null;
    cancel_at_period_end: boolean;
    current_period_end_at?: string | null;
    current_period_end_at_human?: string | null;
}

export interface PricingPlansPageProps extends PageProps {
    creditBased?: boolean;
    plans: Record<PlanType, PlanCard[]>;
    currentSubscriptions: CurrentSubscription[];
    yearlyDiscountPercent?: number;
}

const ACTIVE_RECURRING_STATUSES = new Set(['trialing', 'active', 'past_due', 'unpaid', 'incomplete']);

type PlanCardCta = { kind: 'subscribe' } | { kind: 'active' } | { kind: 'resume'; subscriptionId: number };

function formatMoney(amount: number, currency: string): string {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
    }).format(amount / 100);
}

function intervalLabel(plan: PlanCard): string {
    if (plan.plan_type === 'lifetime') {
        return 'One-time purchase';
    }

    return plan.interval ? `Per ${plan.interval}` : plan.type;
}

function planCardCta(plan: PlanCard, subscriptions: CurrentSubscription[]): PlanCardCta {
    const sub = subscriptions.find((s) => {
        if (s.stripe_price_id !== plan.stripe_price_id) {
            return false;
        }
        const isLifetime = plan.plan_type === 'lifetime' || plan.type === 'one_time';
        if (isLifetime) {
            return s.type === 'one_time' && s.status === 'active';
        }

        return s.type === 'subscription' && ACTIVE_RECURRING_STATUSES.has(s.status);
    });
    if (!sub) {
        return { kind: 'subscribe' };
    }
    const isLifetime = plan.plan_type === 'lifetime' || plan.type === 'one_time';
    if (isLifetime) {
        return { kind: 'active' };
    }
    if (sub.cancel_at_period_end) {
        return { kind: 'resume', subscriptionId: sub.id };
    }

    return { kind: 'active' };
}

function looksLikeIgAccountSlotFeature(line: string): boolean {
    const s = line.toLowerCase();

    return /\btrack\b/.test(s) && /\big\b/.test(s) && s.includes('account');
}

const tabLabels: Record<PlanType, string> = {
    monthly: 'Monthly',
    yearly: 'Yearly',
    lifetime: 'Lifetime',
};

const tabIcons: Record<PlanType, LucideIcon> = {
    monthly: Calendar,
    yearly: RefreshCw,
    lifetime: Infinity,
};

/** Main icon + corner watermark from product name (Starter / Growth / Scale / Lifetime / …). */
function planVisualsForProductName(productName: string): { Icon: LucideIcon; Watermark: LucideIcon } {
    const n = productName.toLowerCase().replace(/\s+pack$/i, '').trim();

    const rules: { pattern: RegExp; Icon: LucideIcon; Watermark: LucideIcon }[] = [
        { pattern: /\b(lifetime|perpetual|forever)\b/i, Icon: Infinity, Watermark: Sparkles },
        { pattern: /\b(enterprise|ultimate|unlimited|scale)\b/i, Icon: Layers, Watermark: Sparkles },
        { pattern: /\b(business|premium|advanced|max|elite)\b/i, Icon: Gem, Watermark: Zap },
        { pattern: /\b(professional|pro|plus|growth|team)\b/i, Icon: TrendingUp, Watermark: Sparkles },
        { pattern: /\b(starter|basic|essential|lite|free|mini|solo|hobby)\b/i, Icon: Sprout, Watermark: Zap },
    ];

    for (const r of rules) {
        if (r.pattern.test(n)) {
            return {
                Icon: r.Icon ?? Sprout,
                Watermark: r.Watermark ?? Sparkles,
            };
        }
    }

    let h = 0;
    for (let i = 0; i < n.length; i++) {
        h = (h * 31 + n.charCodeAt(i)) >>> 0;
    }
    const icons: LucideIcon[] = [Sprout, TrendingUp, Layers];
    const marks: LucideIcon[] = [Sparkles, Zap, Sparkles];
    const Icon = icons[h % icons.length] ?? Sprout;
    const Watermark = marks[(h >> 4) % marks.length] ?? Sparkles;

    return { Icon, Watermark };
}

function PricingPlanPackCard({
    plan,
    cardIndex,
    busy,
    cta,
    onSubscribe,
    onResumeSubscription,
    monthlyListPriceCents,
    creditBased,
}: {
    plan: PlanCard;
    /** Row position for “Best value” ribbon only */
    cardIndex: number;
    busy: boolean;
    cta: PlanCardCta;
    onSubscribe: () => void;
    onResumeSubscription: (subscriptionId: number) => void;
    monthlyListPriceCents?: number | null;
    creditBased: boolean;
}) {
    const visuals = planVisualsForProductName(plan.product_name);
    const PlanIcon = visuals.Icon ?? Sprout;
    const PlanWatermark = visuals.Watermark ?? Sparkles;
    const displayName = plan.product_name.replace(/\s+pack$/i, '').trim();
    const isFeatured = cardIndex === 1;
    const showYearlyAsMonthlyEquiv = plan.plan_type === 'yearly';
    const displayAmountCents = showYearlyAsMonthlyEquiv ? Math.round(plan.amount / 12) : plan.amount;
    const priceStr = formatMoney(displayAmountCents, plan.currency);
    const listMonthlyFormatted =
        showYearlyAsMonthlyEquiv &&
        monthlyListPriceCents != null &&
        monthlyListPriceCents > 0 &&
        monthlyListPriceCents > displayAmountCents
            ? formatMoney(monthlyListPriceCents, plan.currency)
            : null;
    const creditLimit = plan.credit_limit ?? 0;
    const rawFeatureLines =
        plan.features.length > 0
            ? plan.features.map((f) => (f.description ? `${f.name} — ${f.description}` : f.name))
            : ['Secure checkout', 'Managed in your workspace'];
    const featureLines =
        creditBased && creditLimit > 0
            ? rawFeatureLines.filter((line) => !looksLikeIgAccountSlotFeature(line))
            : rawFeatureLines;
    const defaultCtaLabel = plan.plan_type === 'lifetime' ? 'Purchase lifetime access' : 'Subscribe now';
    const ctaLabel =
        cta.kind === 'active' ? 'Currently active' : cta.kind === 'resume' ? 'Resume subscription' : defaultCtaLabel;
    const ctaDisabled = busy || cta.kind === 'active';
    const handleCtaClick = () => {
        if (cta.kind === 'subscribe') {
            onSubscribe();
        } else if (cta.kind === 'resume') {
            onResumeSubscription(cta.subscriptionId);
        }
    };

    return (
        <div className="relative h-full min-w-0">
            {isFeatured ? (
                <span className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-(--dashboard-border) bg-(--dashboard-success) px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-(--dashboard-sidebar-active-fg) shadow-(--dashboard-shadow-card)">
                    Best value
                </span>
            ) : null}
            <div
                className={cn(
                    'relative grid h-full min-h-[15rem] w-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) text-center shadow-(--dashboard-shadow-card) sm:min-h-[17rem]',
                )}
            >
                <div
                    className={cn(
                        'relative isolate min-h-0 overflow-hidden rounded-t-(--dashboard-radius-card)',
                        /* Single tint; bottom edge is a smooth arc (rainbow shape), not multicolor stripes */
                        'bg-[color-mix(in_oklab,var(--dashboard-primary)_14%,var(--dashboard-muted-bg))]',
                        /* Elliptical bottom corners meet so the lower edge bows like an arc */
                        '[border-bottom-left-radius:50%_2.25rem] [border-bottom-right-radius:50%_2.25rem] sm:[border-bottom-left-radius:50%_2.75rem] sm:[border-bottom-right-radius:50%_2.75rem]',
                        'pb-7 pt-6',
                    )}
                >
                    <PlanWatermark
                        className="pointer-events-none absolute right-3 top-3 size-16 text-(--dashboard-text)/8 sm:right-4 sm:top-4 sm:size-20"
                        strokeWidth={1}
                        aria-hidden
                    />
                    <div className="relative z-1 flex flex-col items-center gap-1 px-4">
                        <p className="text-[clamp(1.35rem,4vw,1.85rem)] font-bold tabular-nums text-(--dashboard-primary)">
                            {priceStr}
                        </p>
                        {listMonthlyFormatted ? (
                            <del className="text-(length:--dashboard-font-small) font-semibold text-(--dashboard-muted)">
                                {listMonthlyFormatted}
                            </del>
                        ) : null}
                        <p className="text-(length:--dashboard-font-small) font-bold uppercase tracking-wide text-(--dashboard-text)">
                            {displayName}
                        </p>
                        {plan.nickname ? (
                            <p className="text-(length:--dashboard-font-small) text-(--dashboard-muted)">{plan.nickname}</p>
                        ) : null}
                        <p className="text-(length:--dashboard-font-small) text-(--dashboard-muted)">{intervalLabel(plan)}</p>
                    </div>
                </div>

                <div className="relative z-[2] flex min-h-0 flex-1 flex-col bg-(--dashboard-card)">
                    <div className="flex min-h-0 flex-1 flex-col px-3.5 pb-0 pt-0 sm:px-5">
                        <div className="relative z-10 mx-auto -mt-5 mb-2 flex size-14 shrink-0 items-center justify-center rounded-full border border-(--dashboard-border) bg-(--dashboard-surface) text-(--dashboard-primary) shadow-(--dashboard-shadow-card) sm:-mt-6 sm:mb-3 sm:size-16">
                            <PlanIcon className="size-7 sm:size-8" strokeWidth={1.35} aria-hidden />
                        </div>

                        {creditBased && creditLimit > 0 ? (
                            <div className="mb-2 flex items-center gap-2.5 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-muted-bg)/40 px-3 py-2 text-left sm:mb-2.5">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--dashboard-surface) text-(--dashboard-primary)">
                                    <Users className="size-4" strokeWidth={2} aria-hidden />
                                </div>
                                <p className="min-w-0 flex-1 text-left text-(length:--dashboard-font-small) font-semibold leading-tight">
                                    <span className="text-(--dashboard-muted)">Account limit:</span>{' '}
                                    <span className="tabular-nums text-lg font-bold text-(--dashboard-text) sm:text-xl">
                                        {creditLimit.toLocaleString()}
                                    </span>
                                </p>
                            </div>
                        ) : null}

                        <ul className="mb-3 space-y-1.5 text-left text-(length:--dashboard-font-p) leading-snug text-(--dashboard-text) sm:mb-4">
                            {featureLines.map((line, i) => (
                                <li key={`${plan.stripe_price_id}-f-${i}`} className="flex gap-1.5">
                                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-(--dashboard-success)" aria-hidden />
                                    <span>{line}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <button
                        type="button"
                        disabled={ctaDisabled}
                        onClick={handleCtaClick}
                        className={cn(
                            'mt-auto box-border min-h-[2.45rem] w-full min-w-0 rounded-b-(--dashboard-radius-card) border-0 py-2.5 text-(length:--dashboard-font-button) font-semibold transition',
                            'bg-(--dashboard-primary) text-(--dashboard-sidebar-active-fg) hover:opacity-90 focus-visible:ring-2 focus-visible:ring-(--dashboard-primary)/40 disabled:cursor-not-allowed disabled:opacity-60',
                        )}
                    >
                        {busy ? (cta.kind === 'resume' ? 'Resuming…' : 'Working…') : ctaLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function PricingPlans({
    plans,
    currentSubscriptions: initialSubs,
    yearlyDiscountPercent = 20,
}: PricingPlansPageProps) {
    const { auth, creditBased = false } = usePage<PricingPlansPageProps>().props;
    const [activeTab, setActiveTab] = useState<PlanType>('monthly');
    const [currentSubscriptions, setCurrentSubscriptions] = useState<CurrentSubscription[]>(initialSubs);
    const [processingPriceId, setProcessingPriceId] = useState<string | null>(null);
    const [processingResumeId, setProcessingResumeId] = useState<number | null>(null);
    const [demoMessage, setDemoMessage] = useState<string | null>(null);

    useEffect(() => {
        setCurrentSubscriptions(initialSubs);
    }, [initialSubs]);

    const showDemo = useCallback((msg: string) => {
        setDemoMessage(msg);
        window.setTimeout(() => setDemoMessage(null), 3200);
    }, []);

    const subscribe = useCallback(
        (priceId: string) => {
            setProcessingPriceId(priceId);
            window.setTimeout(() => {
                setProcessingPriceId(null);
                showDemo('Demo: Stripe Checkout would open here with the selected price.');
            }, 500);
        },
        [showDemo],
    );

    const resumeSubscription = useCallback((subscriptionId: number) => {
        setProcessingResumeId(subscriptionId);
        window.setTimeout(() => {
            setCurrentSubscriptions((prev) =>
                prev.map((s) => (s.id === subscriptionId ? { ...s, cancel_at_period_end: false } : s)),
            );
            setProcessingResumeId(null);
            showDemo('Demo: subscription resume acknowledged.');
        }, 450);
    }, [showDemo]);

    const planList = useMemo(() => plans[activeTab] ?? [], [plans, activeTab]);

    return (
        <AdminPageShell
            title="Pricing plans"
            breadcrumbs={[...adminBreadcrumbs('Pricing plans', auth.user)]}
            containerClassName="w-full max-w-none min-w-0"
        >
           

            {demoMessage ? (
                <motion.div
                    role="status"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-muted-bg)/60 px-3.5 py-2.5 text-(length:--dashboard-font-p) text-(--dashboard-text)"
                >
                    {demoMessage}
                </motion.div>
            ) : null}

            

            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as PlanType)} className="w-full min-w-0 items-center">
                <div className="flex w-full justify-center">
                    <TabsList className="inline-flex h-auto min-h-12 w-auto max-w-full shrink-0 flex-nowrap items-stretch gap-1 rounded-lg border border-(--dashboard-primary)/25 bg-(--dashboard-primary)/10 p-1 shadow-none sm:min-h-14 sm:p-1.5">
                        {(['monthly', 'yearly', 'lifetime'] as PlanType[]).map((key) => {
                            const TabIcon = tabIcons[key];
                            return (
                                <TabsTrigger
                                    key={key}
                                    value={key}
                                    className={cn(
                                        /* Override TabsTrigger default h-[calc(100%-1px)] so pills fill the list in h-auto layouts */
                                        'flex h-auto min-h-0 flex-none self-stretch items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition-colors sm:gap-2.5 sm:px-4 sm:py-2.5 sm:text-(length:--dashboard-font-p)',
                                        'text-(--dashboard-muted)',
                                        /* Inactive only — avoids washing out active pill on hover */
                                        '[&:not([data-active])]:hover:bg-(--dashboard-primary)/18 [&:not([data-active])]:hover:text-(--dashboard-text)',
                                        'data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm',
                                        'data-active:hover:bg-primary data-active:hover:text-primary-foreground',
                                    )}
                                >
                                    <TabIcon
                                        className="size-4 shrink-0 opacity-80 data-active:opacity-100 data-active:text-primary-foreground sm:size-[1.05rem]"
                                        aria-hidden
                                    />
                                    {key === 'yearly' && yearlyDiscountPercent > 0 ? (
                                        <span className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                                            <span className="shrink-0">{tabLabels[key]}</span>
                                            <span className="inline-flex shrink-0 items-center rounded-full bg-(--dashboard-success) px-2 py-0.5 text-[9px] font-bold uppercase leading-none text-(--dashboard-sidebar-active-fg) sm:text-[10px]">
                                                Save {yearlyDiscountPercent}%
                                            </span>
                                        </span>
                                    ) : (
                                        <span className="shrink-0">{tabLabels[key]}</span>
                                    )}
                                </TabsTrigger>
                            );
                        })}
                    </TabsList>
                </div>

                {(['monthly', 'yearly', 'lifetime'] as PlanType[]).map((planType) => (
                    <TabsContent key={planType} value={planType} className="mt-5 outline-none">
                        <section
                            className={cn(
                                'overflow-hidden rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) shadow-(--dashboard-shadow-card)',
                            )}
                        >
                            <div className="border-b border-(--dashboard-border) px-4 py-4 sm:px-5">
                                <h2 className="text-(length:--dashboard-font-h4) font-semibold tracking-tight text-(--dashboard-text)">
                                    {tabLabels[planType]} plans
                                </h2>
                                <p className="mt-1 text-(length:--dashboard-font-p) text-(--dashboard-muted)">
                                    Monthly, yearly, or lifetime — wire Stripe when you connect billing.
                                </p>
                            </div>
                            <div className="min-h-128 bg-(--dashboard-card) px-3 pb-6 pt-4 sm:min-h-144 sm:px-5 sm:pb-10 sm:pt-6">
                                {planList.length === 0 ? (
                                    <div className="rounded-(--dashboard-radius-card) border border-dashed border-(--dashboard-border) bg-(--dashboard-muted-bg)/30 px-6 py-12 text-center">
                                        <h3 className="text-(length:--dashboard-font-h4) font-semibold text-(--dashboard-text)">
                                            No {planType} plans yet
                                        </h3>
                                        <p className="mt-2 text-(length:--dashboard-font-p) text-(--dashboard-muted)">
                                            Publish Stripe prices for this billing period to populate this tab.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid w-full min-w-0 grid-cols-1 justify-items-center gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-6 lg:grid-cols-3 lg:gap-8">
                                        {planList.map((plan, index) => {
                                            const monthlyForProduct =
                                                planType === 'yearly'
                                                    ? plans.monthly.find((m) => m.product_id === plan.product_id)
                                                    : undefined;
                                            const cta = planCardCta(plan, currentSubscriptions);
                                            const cardBusy =
                                                processingPriceId === plan.stripe_price_id ||
                                                (cta.kind === 'resume' && processingResumeId === cta.subscriptionId);

                                            return (
                                                <motion.div
                                                    key={plan.stripe_price_id}
                                                    className="w-full max-w-[300px]"
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: index * 0.05, duration: 0.22 }}
                                                >
                                                    <PricingPlanPackCard
                                                        plan={plan}
                                                        cardIndex={index}
                                                        busy={cardBusy}
                                                        cta={cta}
                                                        onSubscribe={() => subscribe(plan.stripe_price_id)}
                                                        onResumeSubscription={resumeSubscription}
                                                        monthlyListPriceCents={monthlyForProduct?.amount ?? null}
                                                        creditBased={creditBased}
                                                    />
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </section>
                    </TabsContent>
                ))}
            </Tabs>

            <p className="mt-8 text-center text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                Review past charges on{' '}
                <Link
                    href={route('billing-history.index')}
                    className="font-medium text-(--dashboard-primary) underline-offset-2 hover:underline"
                >
                    Billing history
                </Link>{' '}
                or manage your{' '}
                <Link
                    href={route('subscription.index')}
                    className="font-medium text-(--dashboard-primary) underline-offset-2 hover:underline"
                >
                    Subscription
                </Link>
                .
            </p>
        </AdminPageShell>
    );
}
