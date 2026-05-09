import { AdminPageSection } from '@/components/admin/AdminPageSection';
import { AdminPageShell } from '@/components/admin/AdminPageShell';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboardFieldClass, dashboardTextareaClass } from '@/lib/dashboard-form-field';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useMemo } from 'react';

export interface PackageItemFormData {
    id: string | null;
    name: string;
}

export interface PackagePriceFormData {
    plan_type: 'monthly' | 'yearly' | 'lifetime';
    stripe_price_id: string | null;
    amount: number;
    nickname: string;
    yearly_discount_percent?: number;
}

export interface PackageFormData {
    name: string;
    /** Optional Stripe Product id (`prod_…`) stored on the package row. */
    stripe_product_id: string;
    package_type: 'stripe_plan' | 'free' | 'appsumo' | 'custom';
    credit_limit: number;
    status: 'active' | 'inactive' | 'draft';
    description: string;
    items: PackageItemFormData[];
    prices: PackagePriceFormData[];
}

const planLabels: Record<PackagePriceFormData['plan_type'], string> = {
    monthly: 'Monthly',
    yearly: 'Yearly',
    lifetime: 'Lifetime',
};

export default function PackageForm({
    mode,
    productId,
    initialForm,
}: {
    mode: 'create' | 'edit';
    productId?: number;
    initialForm: PackageFormData;
}) {
    const { creditBased = false } = usePage<PageProps>().props;
    const form = useForm<PackageFormData>({
        ...initialForm,
        stripe_product_id: initialForm.stripe_product_id ?? '',
    });

    const title = mode === 'create' ? 'Create package' : 'Edit package';

    const submitPath = useMemo(() => {
        if (mode === 'create') {
            return route('admin.packages.store');
        }
        if (productId != null) {
            return route('admin.packages.update', productId);
        }
        return route('admin.packages.index');
    }, [mode, productId]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (mode === 'create') {
            form.post(submitPath, { preserveScroll: true });
        } else {
            form.put(submitPath, { preserveScroll: true });
        }
    };

    const stripeWebhookError = (() => {
        const bag = form.errors as Record<string, string | undefined>;
        const v = bag.stripe_webhook;

        return typeof v === 'string' && v.length > 0 ? v : null;
    })();

    const addItem = () => {
        form.setData('items', [...form.data.items, { id: null, name: '' }]);
    };

    const removeItem = (index: number) => {
        form.setData(
            'items',
            form.data.items.filter((_, i) => i !== index),
        );
    };

    const addPrice = () => {
        const used = new Set(form.data.prices.map((p) => p.plan_type));
        const next: PackagePriceFormData['plan_type'] =
            (['monthly', 'yearly', 'lifetime'] as const).find((t) => !used.has(t)) ?? 'monthly';
        form.setData('prices', [
            ...form.data.prices,
            {
                plan_type: next,
                stripe_price_id: null,
                amount: 0,
                nickname: planLabels[next],
                ...(next === 'yearly' ? { yearly_discount_percent: 0 } : {}),
            },
        ]);
    };

    const removePrice = (index: number) => {
        if (form.data.prices.length <= 1) {
            return;
        }
        form.setData(
            'prices',
            form.data.prices.filter((_, i) => i !== index),
        );
    };

    return (
        <AdminPageShell
            title={title}
            breadcrumbs={[
                { label: 'Admin', href: route('admin.dashboard') },
                { label: 'Packages', href: route('admin.packages.index') },
                { label: title },
            ]}
        >
            <div className="flex flex-wrap gap-2">
                <Link
                    href={route('admin.packages.index')}
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'border-(--dashboard-border)')}
                >
                    Back to list
                </Link>
            </div>

            <div className="space-y-(--dashboard-gap-section)">
            <AdminPageSection>
            <form onSubmit={submit} className="space-y-6">
                {stripeWebhookError ? (
                    <div
                        role="alert"
                        className="rounded-(--dashboard-radius-card) border border-(--dashboard-danger)/40 bg-(--dashboard-danger)/8 px-4 py-3 text-(length:--dashboard-font-small) text-(--dashboard-danger)"
                    >
                        {stripeWebhookError}
                    </div>
                ) : null}
                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="lg:col-span-2">
                        <Label htmlFor="pkg-name">Package name</Label>
                        <Input
                            id="pkg-name"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className={dashboardFieldClass}
                        />
                    </div>
                    <div className="lg:col-span-2">
                        <Label htmlFor="pkg-stripe-product">Stripe product ID (optional)</Label>
                        <Input
                            id="pkg-stripe-product"
                            value={form.data.stripe_product_id}
                            onChange={(e) => form.setData('stripe_product_id', e.target.value)}
                            placeholder="prod_…"
                            className={cn(dashboardFieldClass, 'font-mono')}
                        />
                        <p className="mt-1 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                            Paste from the Stripe Dashboard if you already created a product. Price IDs go in the
                            billing periods below.
                        </p>
                    </div>
                    <div>
                        <Label htmlFor="pkg-type">Package type</Label>
                        <select
                            id="pkg-type"
                            value={form.data.package_type}
                            onChange={(e) =>
                                form.setData('package_type', e.target.value as PackageFormData['package_type'])
                            }
                            className={dashboardFieldClass}
                        >
                            <option value="stripe_plan">Stripe plan</option>
                            <option value="free">Free</option>
                            <option value="appsumo">Appsumo</option>
                            <option value="custom">Custom</option>
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="pkg-status">Status</Label>
                        <select
                            id="pkg-status"
                            value={form.data.status}
                            onChange={(e) => form.setData('status', e.target.value as PackageFormData['status'])}
                            className={dashboardFieldClass}
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="draft">Draft</option>
                        </select>
                    </div>
                    {creditBased ? (
                        <div>
                            <Label htmlFor="pkg-credits">Credit limit</Label>
                            <Input
                                id="pkg-credits"
                                type="number"
                                min={0}
                                value={form.data.credit_limit}
                                onChange={(e) => form.setData('credit_limit', Number(e.target.value))}
                                className={cn(dashboardFieldClass, 'font-mono')}
                            />
                        </div>
                    ) : null}
                    <div className="lg:col-span-2">
                        <Label htmlFor="pkg-desc">Description</Label>
                        <textarea
                            id="pkg-desc"
                            rows={4}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            className={dashboardTextareaClass}
                        />
                    </div>
                </div>

                <section>
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <h3 className="text-(length:--dashboard-font-p) font-semibold text-(--dashboard-text)">
                            Package items
                        </h3>
                        <Button type="button" variant="outline" onClick={addItem} className="gap-1.5">
                            <Plus className="size-4 shrink-0" />
                            Add item
                        </Button>
                    </div>
                    <div className="space-y-3">
                        {form.data.items.map((item, index) => (
                            <div
                                key={index}
                                className="flex flex-wrap items-end gap-2 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-surface) p-3"
                            >
                                <div className="min-w-[12rem] flex-1">
                                    <Label htmlFor={`item-${index}`}>Item name</Label>
                                    <Input
                                        id={`item-${index}`}
                                        value={item.name}
                                        onChange={(e) => {
                                            const next = [...form.data.items];
                                            next[index] = { ...item, name: e.target.value };
                                            form.setData('items', next);
                                        }}
                                        className={dashboardFieldClass}
                                    />
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => removeItem(index)}
                                    disabled={form.data.items.length <= 1}
                                    className="text-destructive"
                                    aria-label="Remove item"
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <h3 className="text-(length:--dashboard-font-p) font-semibold text-(--dashboard-text)">
                            Prices
                        </h3>
                        <Button type="button" variant="outline" onClick={addPrice} className="gap-1.5">
                            <Plus className="size-4 shrink-0" />
                            Add price
                        </Button>
                    </div>
                    <div className="space-y-4">
                        {form.data.prices.map((price, index) => (
                            <div
                                key={index}
                                className="rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-surface) p-4"
                            >
                                <div className="mb-3 flex items-center justify-between">
                                    <p className="text-sm font-semibold text-(--dashboard-text)">
                                        Price #{index + 1} — {planLabels[price.plan_type]}
                                    </p>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => removePrice(index)}
                                        disabled={form.data.prices.length <= 1}
                                    >
                                        Remove
                                    </Button>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <Label htmlFor={`plan-${index}`}>Plan type</Label>
                                        <select
                                            id={`plan-${index}`}
                                            value={price.plan_type}
                                            onChange={(e) => {
                                                const next = [...form.data.prices];
                                                const pt = e.target.value as PackagePriceFormData['plan_type'];
                                                next[index] = {
                                                    ...price,
                                                    plan_type: pt,
                                                    nickname: planLabels[pt],
                                                    yearly_discount_percent:
                                                        pt === 'yearly' ? (price.yearly_discount_percent ?? 0) : undefined,
                                                };
                                                form.setData('prices', next);
                                            }}
                                            className={dashboardFieldClass}
                                        >
                                            {(Object.keys(planLabels) as PackagePriceFormData['plan_type'][]).map(
                                                (k) => (
                                                    <option key={k} value={k}>
                                                        {planLabels[k]}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                    </div>
                                    <div>
                                        <Label htmlFor={`amt-${index}`}>Amount (USD)</Label>
                                        <Input
                                            id={`amt-${index}`}
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            value={price.amount}
                                            onChange={(e) => {
                                                const next = [...form.data.prices];
                                                next[index] = { ...price, amount: Number(e.target.value) };
                                                form.setData('prices', next);
                                            }}
                                            className={cn(dashboardFieldClass, 'font-mono')}
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <Label htmlFor={`nick-${index}`}>Nickname</Label>
                                        <Input
                                            id={`nick-${index}`}
                                            value={price.nickname}
                                            onChange={(e) => {
                                                const next = [...form.data.prices];
                                                next[index] = { ...price, nickname: e.target.value };
                                                form.setData('prices', next);
                                            }}
                                            className={dashboardFieldClass}
                                        />
                                    </div>
                                    {price.plan_type === 'yearly' ? (
                                        <div>
                                            <Label htmlFor={`yd-${index}`}>Yearly discount (%)</Label>
                                            <Input
                                                id={`yd-${index}`}
                                                type="number"
                                                min={0}
                                                max={100}
                                                value={price.yearly_discount_percent ?? 0}
                                                onChange={(e) => {
                                                    const next = [...form.data.prices];
                                                    next[index] = {
                                                        ...price,
                                                        yearly_discount_percent: Number(e.target.value),
                                                    };
                                                    form.setData('prices', next);
                                                }}
                                                className={cn(dashboardFieldClass, 'font-mono')}
                                            />
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="flex flex-wrap justify-end gap-3 border-t border-(--dashboard-border) pt-4">
                    <Link
                        href={route('admin.packages.index')}
                        className={cn(buttonVariants({ variant: 'outline', size: 'default' }))}
                    >
                        Cancel
                    </Link>
                    <Button type="submit" disabled={form.processing} className="gap-2">
                        <Save className="size-4 shrink-0" />
                        {mode === 'create' ? 'Create package' : 'Save changes'}
                    </Button>
                </div>
            </form>
            </AdminPageSection>
            </div>
        </AdminPageShell>
    );
}
