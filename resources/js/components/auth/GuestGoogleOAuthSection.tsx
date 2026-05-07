import { cn } from '@/lib/utils';

/** Official Google “G” colors (brand mark only). */
function GoogleMark() {
    return (
        <svg
            className="size-[1.125rem] shrink-0"
            aria-hidden
            viewBox="0 0 24 24"
        >
            <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
        </svg>
    );
}

const googleOAuthButtonClass = cn(
    'inline-flex h-10 min-h-10 w-full items-center justify-center gap-3 rounded-[var(--dashboard-radius-sm)] border px-4 text-sm font-medium whitespace-nowrap no-underline transition-[background-color,border-color,box-shadow,transform] outline-none select-none',
    'border-[#4285F4]/45 bg-[#4285F4]/[0.1] text-[var(--dashboard-text)] shadow-sm',
    'hover:border-[#4285F4]/60 hover:bg-[#4285F4]/[0.16]',
    'focus-visible:ring-2 focus-visible:ring-[#4285F4]/35 focus-visible:ring-offset-0',
    'active:translate-y-px',
    'dark:border-[#4285F4]/50 dark:bg-[#4285F4]/15 dark:hover:border-[#4285F4]/65 dark:hover:bg-[#4285F4]/22',
);

type GuestGoogleOAuthSectionProps = {
    /** Shown in the divider chip (default matches login). */
    dividerLabel?: string;
    className?: string;
};

/**
 * Google OAuth entry + “or email” divider for guest auth pages (login, register).
 * Height matches primary auth buttons (`size="lg"` / h-10).
 */
export function GuestGoogleOAuthSection({
    dividerLabel = 'Or email',
    className,
}: GuestGoogleOAuthSectionProps) {
    return (
        <div className={cn('mb-4 flex flex-col gap-4', className)}>
            <a href={route('google.redirect')} className={googleOAuthButtonClass}>
                <GoogleMark />
                Continue with Google
            </a>
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-[var(--dashboard-border)]" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[var(--dashboard-card)] px-2 text-[var(--dashboard-muted)]">
                        {dividerLabel}
                    </span>
                </div>
            </div>
        </div>
    );
}
