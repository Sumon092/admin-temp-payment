import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/Components/InputError';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Forgot password" />

            <div className="mb-6 space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Reset your password
                </h1>
                <p className="text-sm text-[var(--dashboard-muted)]">
                    Enter the email you used to register. We will send a link to
                    choose a new password (delivered via your app mailer, e.g.
                    Mailtrap in local development).
                </p>
            </div>

            {status ? (
                <div className="mb-4 rounded-md border border-[var(--dashboard-success)]/30 bg-[var(--dashboard-success)]/10 px-3 py-2 text-sm font-medium text-[var(--dashboard-success)]">
                    {status}
                </div>
            ) : null}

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

                <Button
                    type="submit"
                    className="w-full"
                    disabled={processing}
                >
                    {processing ? 'Sending…' : 'Email reset link'}
                </Button>

                <p className="text-center text-sm text-[var(--dashboard-muted)]">
                    <Link
                        href={route('login')}
                        className="font-medium text-[var(--dashboard-primary)] hover:underline"
                    >
                        Back to sign in
                    </Link>
                </p>
            </form>
        </GuestLayout>
    );
}
