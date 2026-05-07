import { AdminPageSection } from '@/components/admin/AdminPageSection';
import { AdminPageShell } from '@/components/admin/AdminPageShell';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { TimezonePicker } from '@/components/settings/TimezonePicker';
import { userIsAdmin } from '@/lib/auth-role';
import { dashboardFieldErrorClass } from '@/lib/dashboard-form-field';
import type { PageProps, UserPreferences } from '@/types';
import { useForm, usePage } from '@inertiajs/react';
import { Bell, Check, Clock3, Loader2 } from 'lucide-react';
import { type FormEventHandler } from 'react';

type PreferencesPageProps = PageProps<{
    timezones: string[];
    preferences: UserPreferences;
    timezone: string;
    region: string | null;
    notifications_enabled: boolean;
}>;

const selectTriggerClass =
    'w-full border-(--dashboard-border) bg-(--dashboard-card) text-(--dashboard-text) shadow-none';

type PreferencesForm = {
    timezone: string;
    region: string;
    preferences: UserPreferences;
    notifications_enabled: boolean;
};

export default function PreferencesSettings() {
    const {
        timezones,
        preferences,
        timezone,
        region,
        notifications_enabled,
        flash,
        auth,
    } = usePage<PreferencesPageProps>().props;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm<PreferencesForm>({
            timezone: timezone ?? 'UTC',
            region: region ?? '',
            preferences,
            notifications_enabled,
        });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('admin.settings.preferences.update'));
    };

    return (
        <AdminPageShell
            title="Preferences"
            breadcrumbs={[
                userIsAdmin(auth.user)
                    ? { label: 'Admin', href: route('admin.dashboard') }
                    : { label: 'Overview', href: route('overview.index') },
                { label: 'Preferences' },
            ]}
        >
            <div className="w-full min-w-0 space-y-(--dashboard-gap-section)">
                <div className="space-y-1">
                    <h1 className="text-(length:--dashboard-font-h2) font-semibold tracking-tight text-(--dashboard-text)">
                        Preferences
                    </h1>
                    <p className="text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                        Set your timezone and whether you want to receive optional
                        notifications. Values are saved to your account.
                    </p>
                </div>

                {flash?.success ? (
                    <p
                        className="rounded-(--dashboard-radius-md) border border-(--dashboard-success)/30 bg-(--dashboard-success)/10 px-3 py-2 text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)"
                        role="status"
                    >
                        {flash.success}
                    </p>
                ) : null}

                <form onSubmit={submit} className="space-y-(--dashboard-gap-section)">
                    <div className="flex min-w-0 flex-col gap-(--dashboard-gap-section) lg:flex-row lg:items-stretch">
                        <AdminPageSection
                            className="min-w-0 flex-1"
                            delay={0.02}
                            title="Timezone"
                            description="Timestamps and scheduled messages use this zone."
                            icon={Clock3}
                            fillHeight
                        >
                            <TimezonePicker
                                id="pref-timezone"
                                value={data.timezone}
                                onChange={(tz) => setData('timezone', tz)}
                                timezones={timezones}
                                invalid={Boolean(errors.timezone)}
                                errorText={errors.timezone}
                                hintText={
                                    errors.timezone
                                        ? undefined
                                        : 'All timestamps in the app are shown in this zone unless a report specifies UTC.'
                                }
                                triggerClassName={selectTriggerClass}
                            />
                        </AdminPageSection>

                        <AdminPageSection
                            className="min-w-0 flex-1"
                            delay={0.04}
                            title="Notifications"
                            description="Turn off to stop optional notifications such as digests and product news. Critical alerts may still be delivered when required."
                            icon={Bell}
                            fillHeight
                        >
                            <div className="flex h-full min-h-0 w-full min-w-0 flex-col gap-3 rounded-(--dashboard-radius-md) border border-(--dashboard-border) bg-(--dashboard-bg) p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                                <div className="min-w-0 flex-1 space-y-1">
                                    <Label
                                        htmlFor="pref-notifications"
                                        className="text-(length:--dashboard-font-small) font-medium text-(--dashboard-text)"
                                    >
                                        Notifications
                                    </Label>
                                    <p className="text-(length:--dashboard-font-small) leading-snug text-(--dashboard-muted)">
                                        When enabled, you may receive workspace and
                                        product-related notifications.
                                    </p>
                                    {errors.notifications_enabled ? (
                                        <p className={dashboardFieldErrorClass}>
                                            {errors.notifications_enabled}
                                        </p>
                                    ) : null}
                                </div>
                                <Switch
                                    id="pref-notifications"
                                    checked={data.notifications_enabled}
                                    onCheckedChange={(checked) =>
                                        setData('notifications_enabled', checked)
                                    }
                                    className="shrink-0"
                                    aria-label="Notifications"
                                />
                            </div>
                        </AdminPageSection>
                    </div>

                    <Separator className="bg-(--dashboard-border)" />

                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            type="submit"
                            size="sm"
                            disabled={processing}
                            className="min-w-28 gap-1.5"
                        >
                            {processing ? (
                                <Loader2
                                    className="size-3.5 animate-spin"
                                    aria-hidden
                                />
                            ) : null}
                            Save changes
                        </Button>
                        {recentlySuccessful ? (
                            <span className="inline-flex items-center gap-1 text-(length:--dashboard-font-small) font-medium text-(--dashboard-success)">
                                <Check
                                    className="size-3.5 shrink-0"
                                    strokeWidth={2}
                                    aria-hidden
                                />
                                Saved
                            </span>
                        ) : null}
                        {errors.preferences &&
                        typeof errors.preferences === 'string' ? (
                            <p className={dashboardFieldErrorClass}>
                                {errors.preferences}
                            </p>
                        ) : null}
                    </div>
                </form>
            </div>
        </AdminPageShell>
    );
}
