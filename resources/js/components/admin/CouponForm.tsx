import { AdminMiniDonut, AdminSparkArea } from '@/components/admin/admin-charts';
import { AdminPageSection } from '@/components/admin/AdminPageSection';
import { AdminInsightsMetricsRow, AdminPageShell } from '@/components/admin/AdminPageShell';
import { Button, buttonVariants } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboardControlChromeClass, dashboardFieldClass } from '@/lib/dashboard-form-field';
import { cn } from '@/lib/utils';
import { Link, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { type FormEvent } from 'react';

export interface CouponFormFields {
    name: string;
    code: string;
    description: string;
    coupon_type: '' | 'percent' | 'fixed_amount';
    value: string;
    currency: string;
    max_redemptions: string;
    is_active: boolean;
    custom_validation_rules: boolean;
    valid_from: string;
    valid_until: string;
}

interface CouponFormPageProps {
    mode: 'create' | 'edit';
    couponId?: number;
    currencies: string[];
    initialForm: CouponFormFields;
}

const couponTextareaClass = cn(dashboardControlChromeClass, 'min-h-[80px] resize-y py-2');

export default function CouponForm({ mode, couponId, currencies, initialForm }: CouponFormPageProps) {
    const form = useForm<CouponFormFields>(initialForm);
    const isEdit = mode === 'edit';

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (mode === 'create') {
            form.post(route('admin.coupons.store'), { preserveScroll: true });
        } else if (couponId != null) {
            form.put(route('admin.coupons.update', couponId), { preserveScroll: true });
        }
    };

    const title = mode === 'create' ? 'Create coupon' : 'Edit coupon';

    return (
        <AdminPageShell
            title={title}
            breadcrumbs={[
                { label: 'Admin', href: route('admin.dashboard') },
                { label: 'Coupons', href: route('admin.coupons.index') },
                { label: title },
            ]}
        >
            <div className="flex flex-wrap gap-2">
                <Link
                    href={route('admin.coupons.index')}
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'border-(--dashboard-border)')}
                >
                    Back to list
                </Link>
            </div>

            <div className="space-y-(--dashboard-gap-section)">
            <AdminInsightsMetricsRow
                items={[
                    {
                        id: 'uptake',
                        label: 'Uptake trend',
                        children: (
                            <AdminSparkArea
                                data={[
                                    { k: 'W1', v: 3 },
                                    { k: 'W2', v: 5 },
                                    { k: 'W3', v: 4 },
                                ]}
                            />
                        ),
                    },
                    {
                        id: 'types',
                        label: 'Discount types',
                        children: (
                            <AdminMiniDonut
                                data={[
                                    { name: '%', value: 2 },
                                    { name: '$', value: 1 },
                                ]}
                                className="h-28 max-w-none"
                            />
                        ),
                    },
                ]}
            />
            <AdminPageSection>
            <form onSubmit={submit} className="space-y-6">
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="c-name">Coupon name</Label>
                        <Input
                            id="c-name"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className={dashboardFieldClass}
                        />
                        {form.errors.name ? (
                            <p className="mt-1 text-xs text-destructive">{form.errors.name}</p>
                        ) : null}
                    </div>
                    {mode === 'create' ? (
                        <div>
                            <Label htmlFor="c-code">Coupon code</Label>
                            <Input
                                id="c-code"
                                value={form.data.code}
                                onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                className={cn(dashboardFieldClass, 'font-mono uppercase')}
                            />
                            {form.errors.code ? (
                                <p className="mt-1 text-xs text-destructive">{form.errors.code}</p>
                            ) : null}
                        </div>
                    ) : null}
                    <div>
                        <Label htmlFor="c-desc">Description</Label>
                        <textarea
                            id="c-desc"
                            rows={3}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            className={couponTextareaClass}
                        />
                    </div>
                    {mode === 'create' ? (
                        <>
                            <div>
                                <Label htmlFor="c-type">Discount type</Label>
                                <select
                                    id="c-type"
                                    value={form.data.coupon_type}
                                    onChange={(e) =>
                                        form.setData(
                                            'coupon_type',
                                            e.target.value as CouponFormFields['coupon_type'],
                                        )
                                    }
                                    className={dashboardFieldClass}
                                >
                                    <option value="">Select type</option>
                                    <option value="percent">Percentage off</option>
                                    <option value="fixed_amount">Fixed amount off</option>
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="c-val">Value</Label>
                                <Input
                                    id="c-val"
                                    value={form.data.value}
                                    onChange={(e) => form.setData('value', e.target.value)}
                                    placeholder={form.data.coupon_type === 'percent' ? 'e.g. 20' : 'e.g. 10.00'}
                                    className={dashboardFieldClass}
                                />
                            </div>
                            <div>
                                <Label htmlFor="c-curr">Currency</Label>
                                <select
                                    id="c-curr"
                                    value={form.data.currency}
                                    onChange={(e) => form.setData('currency', e.target.value)}
                                    className={dashboardFieldClass}
                                >
                                    {currencies.map((c) => (
                                        <option key={c} value={c}>
                                            {c.toUpperCase()}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="c-max">Max redemptions (optional)</Label>
                                <Input
                                    id="c-max"
                                    value={form.data.max_redemptions}
                                    onChange={(e) => form.setData('max_redemptions', e.target.value)}
                                    className={dashboardFieldClass}
                                />
                            </div>
                        </>
                    ) : null}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <Label htmlFor="c-from">Valid from</Label>
                            <Input
                                id="c-from"
                                type="date"
                                value={form.data.valid_from}
                                onChange={(e) => form.setData('valid_from', e.target.value)}
                                className={dashboardFieldClass}
                            />
                        </div>
                        <div>
                            <Label htmlFor="c-until">Valid until</Label>
                            <Input
                                id="c-until"
                                type="date"
                                value={form.data.valid_until}
                                onChange={(e) => form.setData('valid_until', e.target.value)}
                                className={dashboardFieldClass}
                            />
                        </div>
                    </div>
                    <label className="flex cursor-pointer items-center gap-2 text-(length:--dashboard-font-small) text-(--dashboard-text)">
                        <Checkbox
                            checked={form.data.is_active}
                            onCheckedChange={(c) => form.setData('is_active', c === true)}
                        />
                        Active
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-(length:--dashboard-font-small) text-(--dashboard-text)">
                        <Checkbox
                            checked={form.data.custom_validation_rules}
                            onCheckedChange={(c) => form.setData('custom_validation_rules', c === true)}
                        />
                        Custom validation rules
                    </label>
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-(--dashboard-border) pt-4">
                    <Link
                        href={route('admin.coupons.index')}
                        className={cn(buttonVariants({ variant: 'outline', size: 'default' }))}
                    >
                        Cancel
                    </Link>
                    <Button type="submit" disabled={form.processing} className="gap-2">
                        <Save className="size-4 shrink-0" />
                        {isEdit ? 'Save changes' : 'Create coupon'}
                    </Button>
                </div>
            </form>
            </AdminPageSection>
            </div>
        </AdminPageShell>
    );
}
