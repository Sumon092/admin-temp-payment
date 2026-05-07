import { GuestGoogleOAuthSection } from '@/components/auth/GuestGoogleOAuthSection';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import InputError from '@/Components/InputError';
import GuestLayout from '@/Layouts/GuestLayout';
import { cn } from '@/lib/utils';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

export type RegistrationRegionOption = {
    value: string;
    label: string;
};

export default function Register({
    regions,
}: {
    regions: RegistrationRegionOption[];
}) {
    const defaultRegion = regions[0]?.value ?? '';

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        region: defaultRegion,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const inputClass =
        'border-[var(--dashboard-border)] bg-[var(--dashboard-surface)]';

    const selectTriggerClass = cn(
        'mt-1 flex h-9 min-h-9 w-full min-w-0 rounded-[var(--dashboard-radius-sm)] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface)] px-3 text-sm text-[var(--dashboard-text)] shadow-none outline-none transition-[color,box-shadow,background-color] hover:bg-[var(--dashboard-muted-bg)] focus-visible:border-[var(--dashboard-primary)] focus-visible:ring-2 focus-visible:ring-[var(--dashboard-primary)]/25 focus-visible:ring-offset-0',
    );

    return (
        <GuestLayout>
            <Head title="Register" />

            <div className="mb-6 space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Create your account
                </h1>
                <p className="text-sm text-[var(--dashboard-muted)]">
                    Start with Google or register with email and password.
                </p>
            </div>

            <GuestGoogleOAuthSection />

            <form onSubmit={submit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                        id="name"
                        name="name"
                        value={data.name}
                        autoComplete="name"
                        autoFocus
                        onChange={(e) => setData('name', e.target.value)}
                        className={inputClass}
                    />
                    <InputError message={errors.name} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        className={inputClass}
                    />
                    <InputError message={errors.email} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="region">Region</Label>
                    <Select
                        value={data.region}
                        onValueChange={(v) => v != null && setData('region', v)}
                    >
                        <SelectTrigger
                            id="region"
                            className={selectTriggerClass}
                            aria-invalid={Boolean(errors.region)}
                        >
                            <SelectValue placeholder="Select your region" />
                        </SelectTrigger>
                        <SelectContent>
                            {regions.map((r) => (
                                <SelectItem key={r.value} value={r.value}>
                                    {r.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.region} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        className={inputClass}
                    />
                    <InputError message={errors.password} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password_confirmation">
                        Confirm password
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        autoComplete="new-password"
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        className={inputClass}
                    />
                    <InputError message={errors.password_confirmation} />
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing || regions.length === 0}
                >
                    {processing ? 'Creating account…' : 'Create account'}
                </Button>

                <p className="text-center text-sm text-[var(--dashboard-muted)]">
                    Already have an account?{' '}
                    <Link
                        href={route('login')}
                        className="font-medium text-[var(--dashboard-primary)] hover:underline"
                    >
                        Sign in
                    </Link>
                </p>
            </form>
        </GuestLayout>
    );
}
