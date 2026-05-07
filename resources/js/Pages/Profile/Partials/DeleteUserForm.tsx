import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboardFieldClass, dashboardFieldErrorClass } from '@/lib/dashboard-form-field';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { type FormEventHandler, useEffect, useRef, useState } from 'react';

export default function DeleteUserForm({ className = '' }: { className?: string }) {
    const [open, setOpen] = useState(false);
    const passwordInput = useRef<HTMLInputElement>(null);

    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({
        password: '',
    });

    const closeModal = () => {
        setOpen(false);
        clearErrors();
        reset();
    };

    useEffect(() => {
        if (open) {
            const t = window.setTimeout(() => passwordInput.current?.focus(), 50);
            return () => window.clearTimeout(t);
        }
    }, [open]);

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    return (
        <div className={cn(className)}>
            <Button
                type="button"
                variant="destructive"
                size="sm"
                className="w-full gap-1.5 sm:w-auto"
                onClick={() => setOpen(true)}
            >
                <Trash2 className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
                Delete
            </Button>

            <Dialog open={open} onOpenChange={(next) => !next && closeModal()}>
                <DialogContent
                    className={cn(
                        'gap-0 overflow-hidden border-(--dashboard-border) bg-(--dashboard-card) p-0 text-(--dashboard-text) sm:max-w-md',
                    )}
                    showCloseButton
                >
                    <div className="border-b border-(--dashboard-border) bg-(--dashboard-danger)/8 px-3 py-2.5 sm:px-4">
                        <div className="flex items-start gap-2.5">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-(--dashboard-radius-sm) border border-(--dashboard-danger)/30 bg-(--dashboard-card) text-(--dashboard-danger)">
                                <AlertTriangle className="size-3.5" strokeWidth={2} aria-hidden />
                            </span>
                            <DialogHeader className="flex-1 gap-0.5 space-y-0 text-left">
                                <DialogTitle className="text-(length:--dashboard-font-h6) font-semibold tracking-tight text-(--dashboard-text)">
                                    Delete your account?
                                </DialogTitle>
                                <DialogDescription className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                    This permanently removes your login and access. Enter your password to confirm.
                                </DialogDescription>
                            </DialogHeader>
                        </div>
                    </div>

                    <form onSubmit={deleteUser} className="flex flex-col">
                        <div className="space-y-3 px-3 py-3 sm:px-4">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="delete-account-password"
                                    className="text-(length:--dashboard-font-small) text-(--dashboard-text)"
                                >
                                    Current password
                                </Label>
                                <Input
                                    id="delete-account-password"
                                    ref={passwordInput}
                                    type="password"
                                    name="password"
                                    autoComplete="current-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className={dashboardFieldClass}
                                    aria-invalid={errors.password ? true : undefined}
                                />
                                {errors.password ? (
                                    <p className={dashboardFieldErrorClass}>{errors.password}</p>
                                ) : null}
                            </div>
                        </div>

                        <DialogFooter
                            className={cn(
                                'gap-2 rounded-none border-t border-(--dashboard-border) bg-(--dashboard-bg) px-3 py-3 sm:flex-row sm:justify-end sm:px-4',
                            )}
                        >
                            <Button type="button" variant="outline" size="sm" onClick={closeModal} className="border-(--dashboard-border)">
                                Cancel
                            </Button>
                            <Button type="submit" variant="destructive" size="sm" disabled={processing} className="gap-1.5">
                                {processing ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
                                Delete
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
