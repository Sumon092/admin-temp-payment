import { GuestGoogleOAuthSection } from '@/components/auth/GuestGoogleOAuthSection';
import GuestLayout from '@/Layouts/GuestLayout';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import InputError from '@/Components/InputError';
import { Label } from '@/components/ui/label';
import type { PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const page = usePage<PageProps>();
    const flashError = page.props.flash?.error ?? null;
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Log in" />

            <div className="mb-6 space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Welcome back
                </h1>
                <p className="text-sm text-[var(--dashboard-muted)]">
                    Sign in to continue to your workspace.
                </p>
            </div>

            {status && (
                <div className="mb-4 rounded-md border border-[var(--dashboard-success)]/30 bg-[var(--dashboard-success)]/10 px-3 py-2 text-sm font-medium text-[var(--dashboard-success)]">
                    {status}
                </div>
            )}

            {flashError ? (
                <div
                    className="mb-4 rounded-md border border-[var(--dashboard-danger)]/30 bg-[var(--dashboard-danger)]/10 px-3 py-2 text-sm font-medium text-[var(--dashboard-danger)]"
                    role="alert"
                >
                    {flashError}
                </div>
            ) : null}

            <GuestGoogleOAuthSection />

            <form onSubmit={submit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        autoFocus
                        onChange={(e) => setData('email', e.target.value)}
                        className="border-[var(--dashboard-border)] bg-[var(--dashboard-surface)]"
                    />
                    <InputError message={errors.email} />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="password">Password</Label>
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-xs font-medium text-[var(--dashboard-primary)] hover:underline"
                            >
                                Forgot password?
                            </Link>
                        )}
                    </div>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        autoComplete="current-password"
                        onChange={(e) => setData('password', e.target.value)}
                        className="border-[var(--dashboard-border)] bg-[var(--dashboard-surface)]"
                    />
                    <InputError message={errors.password} />
                </div>

                <div className="flex items-center gap-2">
                    <Checkbox
                        id="remember"
                        checked={data.remember}
                        onCheckedChange={(c) =>
                            setData('remember', c === true)
                        }
                    />
                    <Label
                        htmlFor="remember"
                        className="text-sm font-normal text-[var(--dashboard-muted)]"
                    >
                        Remember me
                    </Label>
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing ? 'Signing in…' : 'Sign in'}
                </Button>

                <p className="text-center text-sm text-[var(--dashboard-muted)]">
                    No account?{' '}
                    <Link
                        href={route('register')}
                        className="font-medium text-[var(--dashboard-primary)] hover:underline"
                    >
                        Create one
                    </Link>
                </p>
            </form>
        </GuestLayout>
    );
}
