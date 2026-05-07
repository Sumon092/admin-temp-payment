import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { adminUserInitials } from '@/components/admin/admin-user-badges';
import { avatarDisplaySrc } from '@/lib/avatar-display';
import { dashboardFieldClass, dashboardFieldErrorClass } from '@/lib/dashboard-form-field';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Check, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { type FormEventHandler, useEffect, useId, useRef, useState } from 'react';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}: {
    mustVerifyEmail: boolean;
    status?: string;
    className?: string;
}) {
    const user = usePage<PageProps>().props.auth.user;
    const fileInputId = useId();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const { data, setData, post, errors, processing, recentlySuccessful, reset } = useForm({
        _method: 'patch',
        name: user.name,
        email: user.email,
        avatar: null as File | null,
        remove_avatar: false,
    });

    useEffect(() => {
        if (data.avatar instanceof File) {
            const url = URL.createObjectURL(data.avatar);
            setPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        }
        setPreviewUrl(null);
        return undefined;
    }, [data.avatar]);

    const displayAvatarSrc =
        previewUrl ?? (data.remove_avatar ? null : avatarDisplaySrc(user.avatar, user.updated_at));

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        // Real HTTP PATCH with multipart/form-data often does not populate PHP `$_POST`, so Laravel
        // sees empty `name` / `email`. Always use POST + `_method` (Laravel method spoofing).
        post(route('profile.update'), {
            preserveScroll: true,
            preserveState: false,
            forceFormData: data.avatar instanceof File,
            onSuccess: () => {
                reset('avatar');
                setData('remove_avatar', false);
            },
        });
    };

    return (
        <section className={cn('flex min-h-0 flex-1 flex-col', className)}>
            <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col space-y-3">
                <div className="flex flex-col gap-3 rounded-(--dashboard-radius-sm) border border-(--dashboard-border) bg-(--dashboard-bg) p-3 sm:flex-row sm:items-center sm:gap-4">
                    <Avatar className="size-14 shrink-0 ring-1 ring-(--dashboard-border) ring-offset-2 ring-offset-(--dashboard-card)">
                        {displayAvatarSrc ? (
                            <AvatarImage
                                key={displayAvatarSrc}
                                src={displayAvatarSrc}
                                alt=""
                                className="object-cover"
                            />
                        ) : null}
                        <AvatarFallback className="bg-(--dashboard-primary) text-(length:--dashboard-font-small) font-semibold text-(--dashboard-sidebar-active-fg)">
                            {adminUserInitials(user.name)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <div>
                            <p className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)">
                                Profile photo
                            </p>
                            <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                JPG, PNG, or WebP up to 2&nbsp;MB. Saved with your profile.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                ref={fileInputRef}
                                id={fileInputId}
                                type="file"
                                name="avatar"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                className="sr-only"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        setData('avatar', file);
                                        setData('remove_avatar', false);
                                    }
                                    e.target.value = '';
                                }}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="gap-1.5 border-(--dashboard-border) text-(--dashboard-text)"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <ImagePlus className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
                                {user.avatar || previewUrl ? 'Replace image' : 'Upload image'}
                            </Button>
                            {(user.avatar ?? previewUrl) && !data.remove_avatar ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="gap-1.5 border-(--dashboard-border) text-(--dashboard-danger)"
                                    onClick={() => {
                                        setData('avatar', null);
                                        setData('remove_avatar', true);
                                    }}
                                >
                                    <Trash2 className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
                                    Remove
                                </Button>
                            ) : null}
                        </div>
                        {errors.avatar ? <p className={dashboardFieldErrorClass}>{errors.avatar}</p> : null}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label htmlFor="profile-name" className="text-(length:--dashboard-font-small) text-(--dashboard-text)">
                            Name
                        </Label>
                        <Input
                            id="profile-name"
                            autoComplete="name"
                            required
                            autoFocus
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className={dashboardFieldClass}
                            aria-invalid={errors.name ? true : undefined}
                        />
                        {errors.name ? <p className={dashboardFieldErrorClass}>{errors.name}</p> : null}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="profile-email" className="text-(length:--dashboard-font-small) text-(--dashboard-text)">
                            Email
                        </Label>
                        <Input
                            id="profile-email"
                            type="email"
                            autoComplete="username"
                            readOnly
                            aria-readonly="true"
                            value={data.email}
                            title="Email cannot be changed on this page"
                            className={cn(
                                dashboardFieldClass,
                                'cursor-default bg-(--dashboard-muted-bg)/45 text-(--dashboard-text) selection:bg-(--dashboard-muted-bg)/50',
                                'focus-visible:border-(--dashboard-border) focus-visible:ring-0',
                            )}
                            aria-invalid={errors.email ? true : undefined}
                        />
                       
                        {errors.email ? <p className={dashboardFieldErrorClass}>{errors.email}</p> : null}
                    </div>
                </div>

                {mustVerifyEmail && user.email_verified_at === null ? (
                    <div
                        className={cn(
                            'rounded-(--dashboard-radius-sm) border border-(--dashboard-warning)/35 bg-(--dashboard-warning)/8 p-3',
                        )}
                    >
                        <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-text)">
                            Your email address is unverified.{' '}
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                className="font-semibold text-(--dashboard-primary) underline underline-offset-2 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--dashboard-primary) focus-visible:ring-offset-2 focus-visible:ring-offset-(--dashboard-card)"
                            >
                                Resend verification email
                            </Link>
                        </p>
                        {status === 'verification-link-sent' ? (
                            <p className="mt-1.5 text-(length:--dashboard-font-small) font-medium text-(--dashboard-success)">
                                A new verification link has been sent to your email address.
                            </p>
                        ) : null}
                    </div>
                ) : null}

                <div className="mt-auto flex flex-wrap items-center justify-end gap-2 pt-0.5">
                    {recentlySuccessful ? (
                        <span className="inline-flex items-center gap-1 text-(length:--dashboard-font-small) font-medium text-(--dashboard-success)">
                            <Check className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
                            Saved
                        </span>
                    ) : null}
                    <Button type="submit" size="sm" disabled={processing} className="min-w-28 gap-1.5">
                        {processing ? (
                            <Loader2 className="size-3.5 animate-spin" aria-hidden />
                        ) : null}
                        Save
                    </Button>
                </div>
            </form>
        </section>
    );
}
