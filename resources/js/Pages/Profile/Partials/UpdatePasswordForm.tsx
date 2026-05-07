import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboardFieldClass, dashboardFieldErrorClass } from '@/lib/dashboard-form-field';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { Check, Loader2 } from 'lucide-react';
import { type FormEventHandler, useRef } from 'react';

export default function UpdatePasswordForm({ className = '' }: { className?: string }) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errs) => {
                if (errs.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (errs.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <section className={cn('flex min-h-0 flex-1 flex-col', className)}>
            <form onSubmit={updatePassword} className="flex min-h-0 flex-1 flex-col space-y-3">
                <div className="space-y-1.5">
                    <Label
                        htmlFor="profile-current-password"
                        className="text-(length:--dashboard-font-small) text-(--dashboard-text)"
                    >
                        Current password
                    </Label>
                    <Input
                        id="profile-current-password"
                        ref={currentPasswordInput}
                        type="password"
                        autoComplete="current-password"
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        className={dashboardFieldClass}
                        aria-invalid={errors.current_password ? true : undefined}
                    />
                    {errors.current_password ? (
                        <p className={dashboardFieldErrorClass}>{errors.current_password}</p>
                    ) : null}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="profile-new-password"
                            className="text-(length:--dashboard-font-small) text-(--dashboard-text)"
                        >
                            New password
                        </Label>
                        <Input
                            id="profile-new-password"
                            ref={passwordInput}
                            type="password"
                            autoComplete="new-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className={dashboardFieldClass}
                            aria-invalid={errors.password ? true : undefined}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="profile-password-confirmation"
                            className="text-(length:--dashboard-font-small) text-(--dashboard-text)"
                        >
                            Confirm new password
                        </Label>
                        <Input
                            id="profile-password-confirmation"
                            type="password"
                            autoComplete="new-password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            className={dashboardFieldClass}
                            aria-invalid={errors.password_confirmation ? true : undefined}
                        />
                    </div>
                </div>
                {errors.password ? <p className={dashboardFieldErrorClass}>{errors.password}</p> : null}
                {errors.password_confirmation ? (
                    <p className={dashboardFieldErrorClass}>{errors.password_confirmation}</p>
                ) : null}

                <div className="mt-auto flex flex-wrap items-center justify-end gap-2 pt-0.5">
                    {recentlySuccessful ? (
                        <span className="inline-flex items-center gap-1 text-(length:--dashboard-font-small) font-medium text-(--dashboard-success)">
                            <Check className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
                            Saved
                        </span>
                    ) : null}
                    <Button type="submit" size="sm" disabled={processing} className="min-w-28 gap-1.5">
                        {processing ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
                        Update
                    </Button>
                </div>
            </form>
        </section>
    );
}
