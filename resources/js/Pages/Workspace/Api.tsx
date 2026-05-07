import { AdminPageShell, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { Button, buttonVariants } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { PageProps } from '@/types';
import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    ChevronsLeft,
    ChevronsRight,
    Code2,
    Copy,
    Eye,
    EyeOff,
    List,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

export interface ApiPageProps extends PageProps {
    activeTab: 'api' | 'request-list';
    /** Base URL for example endpoints (from Laravel `APP_URL`). */
    appUrl: string;
}

type RequestLogRow = {
    id: number;
    url: string;
    status: string;
    checkedAt: string;
};

const cardClass =
    'rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) shadow-(--dashboard-shadow-card) min-w-0';

const codeShellClass =
    'rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-[color-mix(in_oklab,var(--dashboard-text)_92%,transparent)] text-(--dashboard-card) shadow-(--dashboard-shadow-card)';

function makeDemoToken(): string {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

const MOCK_LOGS: RequestLogRow[] = [
    {
        id: 1,
        url: 'https://example.com/blog/post-one',
        status: 'Succeeded',
        checkedAt: 'Jan 12, 2026 9:41 AM',
    },
    {
        id: 2,
        url: 'https://example.com/products/widget',
        status: 'Failed',
        checkedAt: 'Jan 12, 2026 9:38 AM',
    },
    {
        id: 3,
        url: 'https://docs.example.com/api',
        status: 'Deferred',
        checkedAt: 'Jan 11, 2026 4:22 PM',
    },
    {
        id: 4,
        url: 'https://example.com/about',
        status: 'Succeeded',
        checkedAt: 'Jan 11, 2026 2:05 PM',
    },
    {
        id: 5,
        url: 'https://example.com/legacy/old-page',
        status: 'Failed',
        checkedAt: 'Jan 10, 2026 11:30 AM',
    },
    {
        id: 6,
        url: 'https://example.com/news/2026-launch',
        status: 'Succeeded',
        checkedAt: 'Jan 10, 2026 8:12 AM',
    },
    {
        id: 7,
        url: 'https://example.com/support/faq',
        status: 'Succeeded',
        checkedAt: 'Jan 9, 2026 6:55 PM',
    },
    {
        id: 8,
        url: 'https://example.com/careers',
        status: 'Failed',
        checkedAt: 'Jan 9, 2026 1:40 PM',
    },
    {
        id: 9,
        url: 'https://example.com/privacy',
        status: 'Succeeded',
        checkedAt: 'Jan 8, 2026 10:18 AM',
    },
    {
        id: 10,
        url: 'https://example.com/terms',
        status: 'Succeeded',
        checkedAt: 'Jan 8, 2026 9:05 AM',
    },
    {
        id: 11,
        url: 'https://example.com/login',
        status: 'Failed',
        checkedAt: 'Jan 7, 2026 5:20 PM',
    },
    {
        id: 12,
        url: 'https://example.com/dashboard',
        status: 'Deferred',
        checkedAt: 'Jan 7, 2026 3:11 PM',
    },
];

function statusPillClass(status: string): string {
    if (status === 'Succeeded') {
        return 'bg-(--dashboard-success)/12 text-(--dashboard-success) ring-1 ring-(--dashboard-success)/28';
    }
    if (status === 'Failed') {
        return 'bg-(--dashboard-danger)/12 text-(--dashboard-danger) ring-1 ring-(--dashboard-danger)/28';
    }
    if (status === 'Deferred') {
        return 'bg-(--dashboard-warning)/12 text-(--dashboard-warning) ring-1 ring-(--dashboard-warning)/30';
    }
    return 'bg-(--dashboard-muted)/15 text-(--dashboard-muted) ring-1 ring-(--dashboard-border)';
}

function CodePanel({
    title,
    code,
    copyLabel = 'Copy',
    onCopied,
    className,
}: {
    title: string;
    code: string;
    copyLabel?: string;
    onCopied?: () => void;
    className?: string;
}) {
    const onCopy = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(code.trim());
            onCopied?.();
        } catch {
            /* ignore */
        }
    }, [code, onCopied]);

    return (
        <div className={cn(codeShellClass, 'h-fit min-h-0 w-full min-w-0 overflow-hidden', className)}>
            <div className="flex items-center justify-between border-b border-(--dashboard-card)/12 px-3 py-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-(--dashboard-card)/80 sm:text-(length:--dashboard-font-small)">
                    {title}
                </p>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 rounded-md bg-(--dashboard-card)/10 px-2 text-xs font-semibold text-(--dashboard-card) hover:bg-(--dashboard-card)/18 sm:h-8 sm:px-2.5 sm:text-(length:--dashboard-font-small)"
                    onClick={onCopy}
                >
                    <Copy className="size-3 shrink-0 opacity-90 sm:size-3.5" aria-hidden />
                    {copyLabel}
                </Button>
            </div>
            <pre className="max-h-72 overflow-auto p-3 text-xs leading-relaxed sm:p-3.5 sm:text-(length:--dashboard-font-small) sm:leading-relaxed">
                <code>{code}</code>
            </pre>
        </div>
    );
}

function visiblePages(current: number, last: number): (number | 'ellipsis')[] {
    if (last <= 1) return [];
    if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
    const pages: (number | 'ellipsis')[] = [1];
    if (current > 3) pages.push('ellipsis');
    const start = Math.max(2, current - 1);
    const end = Math.min(last - 1, current + 1);
    for (let p = start; p <= end; p++) pages.push(p);
    if (current < last - 2) pages.push('ellipsis');
    pages.push(last);
    return pages;
}

export default function Api({ activeTab, appUrl }: ApiPageProps) {
    const page = usePage<ApiPageProps>();
    const authUser = page.props.auth.user;
    const displayName = authUser.name?.trim() || '—';

    const [token, setToken] = useState<string | null>(null);
    const [tokenVisible, setTokenVisible] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [logs, setLogs] = useState<RequestLogRow[]>(() => [...MOCK_LOGS]);
    const [listPage, setListPage] = useState(1);
    const [copyToast, setCopyToast] = useState(false);
    const perPage = 10;

    const baseUrl = appUrl || (typeof window !== 'undefined' ? window.location.origin : '');
    const requestUrl = `${baseUrl}/api/v1/requests`;
    const usageUrl = `${baseUrl}/api/v1/usage`;

    const curlCheck = `curl -X POST \\
  ${requestUrl} \\
  -H "Content-Type: application/json" \\
  -H "X-Access-Token: YOUR_TOKEN" \\
  -d '{
    "targets": [
      "https://example.com/page1",
      "https://example.com/page2"
    ]
  }'`;

    const jsonResponse = `{
  "ok": true,
  "completed": 2,
  "results": [
    { "target": "https://example.com/page1", "status": "completed" },
    { "target": "https://example.com/page2", "status": "failed" }
  ]
}`;

    const creditsCurl = `curl -X GET \\
  ${usageUrl} \\
  -H "X-Access-Token: YOUR_TOKEN"`;

    const creditsResponse = `{
  "ok": true,
  "quota_remaining": 2500,
  "account_name": "Sample account",
  "plans": [
    {
      "name": "Pro",
      "type": "subscription",
      "balance": 2000,
      "active": true,
      "renews_at": "2026-11-26T12:00:00.000000Z"
    },
    {
      "name": "Included",
      "type": "allowance",
      "balance": 500,
      "active": true,
      "renews_at": null
    }
  ]
}`;

    const totalPages = Math.max(1, Math.ceil(logs.length / perPage));
    const safePage = Math.min(listPage, totalPages);
    const pagedRows = useMemo(() => {
        const start = (safePage - 1) * perPage;
        return logs.slice(start, start + perPage);
    }, [logs, safePage, perPage]);

    const from = logs.length === 0 ? 0 : (safePage - 1) * perPage + 1;
    const to = logs.length === 0 ? 0 : Math.min(safePage * perPage, logs.length);

    const showSuccess = useCallback((msg: string) => {
        setSuccess(msg);
        window.setTimeout(() => setSuccess(null), 3200);
    }, []);

    const flashCopyToast = useCallback(() => {
        setCopyToast(true);
        window.setTimeout(() => setCopyToast(false), 1200);
    }, []);

    const generate = useCallback(() => {
        setToken(makeDemoToken());
        setTokenVisible(false);
        showSuccess('API token generated (demo).');
    }, [showSuccess]);

    const regenerate = useCallback(() => {
        setToken(makeDemoToken());
        setTokenVisible(false);
        showSuccess('API token regenerated (demo).');
    }, [showSuccess]);

    const copyToken = useCallback(async () => {
        if (!token) return;
        try {
            await navigator.clipboard.writeText(token);
            flashCopyToast();
        } catch {
            /* ignore */
        }
    }, [token, flashCopyToast]);

    const deleteLog = useCallback((id: number) => {
        if (!window.confirm('Remove this row from the list?')) return;
        setLogs((prev) => prev.filter((r) => r.id !== id));
        showSuccess('Entry removed from the request list.');
    }, [showSuccess]);

    const masked = token && !tokenVisible ? '•'.repeat(Math.max(24, token.length)) : token ?? '';

    const pages = useMemo(() => visiblePages(safePage, totalPages), [safePage, totalPages]);

    useEffect(() => {
        const maxPage = Math.max(1, Math.ceil(logs.length / perPage));
        setListPage((p) => Math.min(p, maxPage));
    }, [logs.length, perPage]);

    const tabLinkClass = (tab: 'api' | 'request-list') =>
        cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:gap-2 sm:px-3 sm:text-sm',
            activeTab === tab
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-(--dashboard-muted) hover:bg-(--dashboard-primary)/18 hover:text-(--dashboard-text)',
        );

    return (
        <AdminPageShell title="API workspace" breadcrumbs={[...adminBreadcrumbs('API workspace', authUser)]}>
            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 md:space-y-5"
            >
                <section className={cn(cardClass, 'overflow-hidden')}>
                    <div className="p-4 sm:p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--dashboard-muted) sm:text-(length:--dashboard-font-small)">
                                    Developer
                                </p>
                                <h1 className="mt-1 text-lg font-semibold tracking-tight text-(--dashboard-text) sm:text-xl">
                                    API workspace
                                </h1>
                                <p className="mt-1.5 max-w-xl text-sm leading-snug text-(--dashboard-muted) sm:text-(length:--dashboard-font-p) sm:leading-normal">
                                    Issue an access token, copy request examples, and review recent API activity.
                                </p>
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    {['REST v1', 'JSON', 'Bearer-style header'].map((label) => (
                                        <span
                                            key={label}
                                            className="inline-flex items-center rounded-md border border-(--dashboard-primary)/20 bg-(--dashboard-primary)/8 px-2 py-0.5 text-[11px] font-medium text-(--dashboard-text) sm:text-xs"
                                        >
                                            {label}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                                <Link
                                    href={route('api.documentation')}
                                    className={cn(
                                        buttonVariants({ variant: 'outline', size: 'sm' }),
                                        'gap-1.5 whitespace-nowrap border-(--dashboard-primary)/25 bg-(--dashboard-primary)/8 hover:bg-(--dashboard-primary)/14 sm:gap-2',
                                    )}
                                >
                                    <BookOpen className="size-3.5 shrink-0 sm:size-4" aria-hidden />
                                    API documentation
                                    <ArrowRight className="size-3.5 sm:size-4" aria-hidden />
                                </Link>
                            </div>
                        </div>
                        <div className="mt-4 border-t border-(--dashboard-border) pt-3">
                            <nav
                                className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                                aria-label="API sections"
                            >
                                <div className="inline-flex w-fit max-w-full rounded-lg border border-(--dashboard-primary)/25 bg-(--dashboard-primary)/10 p-0.5">
                                    <Link
                                        href={route('api.index', { tab: 'api' })}
                                        preserveScroll
                                        className={tabLinkClass('api')}
                                    >
                                        <Code2 className="size-3.5 shrink-0 opacity-80 sm:size-4" aria-hidden />
                                        Guide
                                    </Link>
                                    <Link
                                        href={route('api.index', { tab: 'request-list' })}
                                        preserveScroll
                                        className={tabLinkClass('request-list')}
                                    >
                                        <List className="size-3.5 shrink-0 opacity-80 sm:size-4" aria-hidden />
                                        Requests
                                    </Link>
                                </div>
                                <p className="text-xs text-(--dashboard-muted) sm:text-right">
                                    {activeTab === 'api' ? 'Endpoints & authentication' : 'Recent requests (demo data)'}
                                </p>
                            </nav>
                        </div>
                    </div>
                </section>

                {activeTab === 'api' ? (
                    <div className="grid auto-rows-auto gap-4 lg:grid-cols-12 lg:items-stretch">
                        <div
                            className={cn(
                                cardClass,
                                'flex min-h-0 flex-col overflow-hidden lg:col-span-5 lg:min-h-[18rem]',
                            )}
                        >
                            <div className="shrink-0 border-b border-(--dashboard-border) bg-(--dashboard-mutedBg)/60 px-4 py-2.5">
                                <h3 className="text-xs font-semibold uppercase tracking-wide text-(--dashboard-text) sm:text-(length:--dashboard-font-small)">
                                    Authentication
                                </h3>
                                <p className="mt-0.5 text-xs text-(--dashboard-muted) sm:text-(length:--dashboard-font-p)">
                                    Generate and manage your access token.
                                </p>
                            </div>
                            <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 sm:gap-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-(length:--dashboard-font-p) font-medium text-(--dashboard-text)">
                                        API Access Token
                                    </p>
                                    {token ? (
                                        <Button type="button" size="sm" variant="secondary" onClick={regenerate}>
                                            Regenerate
                                        </Button>
                                    ) : (
                                        <Button type="button" size="sm" onClick={generate}>
                                            Generate
                                        </Button>
                                    )}
                                </div>
                                {success ? (
                                    <div
                                        className="rounded-(--dashboard-radius-card) border border-(--dashboard-success)/30 bg-(--dashboard-success)/10 px-3 py-2 text-(length:--dashboard-font-p) text-(--dashboard-success)"
                                        role="status"
                                    >
                                        {success}
                                    </div>
                                ) : null}
                                {token ? (
                                    <div className="space-y-3">
                                        <div
                                            className="w-full overflow-x-auto rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-mutedBg) px-3 py-2 font-mono text-(length:--dashboard-font-small) text-(--dashboard-text) sm:text-(length:--dashboard-font-p)"
                                            aria-live="polite"
                                        >
                                            {masked}
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <Button type="button" variant="outline" size="sm" className="gap-2" onClick={copyToken}>
                                                <Copy className="size-3.5" aria-hidden />
                                                Copy token
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="gap-2"
                                                onClick={() => setTokenVisible((v) => !v)}
                                            >
                                                {tokenVisible ? (
                                                    <EyeOff className="size-3.5" aria-hidden />
                                                ) : (
                                                    <Eye className="size-3.5" aria-hidden />
                                                )}
                                                {tokenVisible ? 'Hide' : 'Reveal'}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-(--dashboard-radius-card) border border-(--dashboard-warning)/35 bg-(--dashboard-warning)/10 px-4 py-3 text-(length:--dashboard-font-p) text-(--dashboard-warning)">
                                        No token yet. Generate one to authenticate API calls.
                                    </div>
                                )}
                                <p className="mt-auto border-t border-(--dashboard-border) pt-3 text-xs leading-snug text-(--dashboard-muted)">
                                    Treat tokens like passwords: store them in a secret manager and rotate if exposed.
                                </p>
                            </div>
                        </div>

                        <div
                            className={cn(
                                cardClass,
                                'flex min-h-0 flex-col overflow-hidden lg:col-span-7 lg:min-h-[18rem]',
                            )}
                        >
                            <div className="shrink-0 border-b border-(--dashboard-border) bg-(--dashboard-mutedBg)/60 px-4 py-2.5">
                                <h3 className="text-xs font-semibold uppercase tracking-wide text-(--dashboard-text) sm:text-(length:--dashboard-font-small)">
                                    Quick Start
                                </h3>
                                <p className="mt-0.5 text-xs text-(--dashboard-muted) sm:text-(length:--dashboard-font-p)">
                                    Use the endpoint below with JSON body and your token.
                                </p>
                            </div>
                            <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 sm:gap-4">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className={cn('rounded-(--dashboard-radius-card) border border-(--dashboard-border) p-3')}>
                                        <p className="text-(length:--dashboard-font-small) font-semibold uppercase tracking-wide text-(--dashboard-muted)">
                                            Method
                                        </p>
                                        <p className="mt-1 inline-flex rounded-md bg-(--dashboard-primary)/15 px-2 py-1 text-(length:--dashboard-font-small) font-bold text-(--dashboard-primary)">
                                            POST
                                        </p>
                                    </div>
                                    <div className={cn('rounded-(--dashboard-radius-card) border border-(--dashboard-border) p-3')}>
                                        <p className="text-(length:--dashboard-font-small) font-semibold uppercase tracking-wide text-(--dashboard-muted)">
                                            Endpoint
                                        </p>
                                        <code className="mt-1 block break-all text-(length:--dashboard-font-small) text-(--dashboard-text) sm:text-(length:--dashboard-font-p)">
                                            {requestUrl}
                                        </code>
                                    </div>
                                </div>
                                <div className="rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-mutedBg)/50 p-3 text-sm text-(--dashboard-text) sm:text-(length:--dashboard-font-p)">
                                    <p className="font-semibold text-(--dashboard-text)">Behavior</p>
                                    <ul className="mt-2 list-disc space-y-1 pl-5 text-(--dashboard-muted)">
                                        <li>Each call accepts up to 25 targets; larger workloads should be split client-side.</li>
                                        <li>
                                            Usage is counted for <strong className="text-(--dashboard-text)">completed</strong> and{' '}
                                            <strong className="text-(--dashboard-text)">failed</strong> outcomes.
                                        </li>
                                        <li>
                                            <strong className="text-(--dashboard-text)">Deferred</strong> responses do not consume quota;
                                            retry after a short backoff.
                                        </li>
                                    </ul>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="rounded-(--dashboard-radius-card) border border-(--dashboard-border) p-3">
                                        <p className="text-(length:--dashboard-font-small) font-semibold uppercase tracking-wide text-(--dashboard-muted)">
                                            Required headers
                                        </p>
                                        <p className="mt-2 text-(length:--dashboard-font-small) text-(--dashboard-text) sm:text-(length:--dashboard-font-p)">
                                            <code>Content-Type: application/json</code>
                                        </p>
                                        <p className="mt-1 text-(length:--dashboard-font-small) text-(--dashboard-text) sm:text-(length:--dashboard-font-p)">
                                            <code>X-Access-Token: YOUR_TOKEN</code>
                                        </p>
                                    </div>
                                    <div className="rounded-(--dashboard-radius-card) border border-(--dashboard-border) p-3">
                                        <p className="text-(length:--dashboard-font-small) font-semibold uppercase tracking-wide text-(--dashboard-muted)">
                                            Body
                                        </p>
                                        <p className="mt-2 text-(length:--dashboard-font-small) text-(--dashboard-text) sm:text-(length:--dashboard-font-p)">
                                            <code>targets</code> array (required)
                                        </p>
                                    </div>
                                </div>
                                <p className="mt-auto border-t border-(--dashboard-border) pt-3 text-xs leading-snug text-(--dashboard-muted)">
                                    Use idempotent client keys so retries do not duplicate side effects.
                                </p>
                            </div>
                        </div>

                        <div className="min-h-0 self-start lg:col-span-6">
                            <CodePanel title="cURL request example" code={curlCheck} onCopied={flashCopyToast} />
                        </div>
                        <div className="min-h-0 self-start lg:col-span-6">
                            <CodePanel title="Response example" code={jsonResponse} onCopied={flashCopyToast} />
                        </div>

                        <div className={cn(cardClass, 'min-h-0 overflow-hidden lg:col-span-12')}>
                            <div className="shrink-0 border-b border-(--dashboard-border) bg-(--dashboard-mutedBg)/60 px-4 py-2.5">
                                <h3 className="text-xs font-semibold uppercase tracking-wide text-(--dashboard-text) sm:text-(length:--dashboard-font-small)">
                                    Usage endpoint
                                </h3>
                                <p className="mt-0.5 text-xs text-(--dashboard-muted) sm:text-(length:--dashboard-font-p)">
                                    Read remaining quota and active plan balances.
                                </p>
                            </div>
                            <div className="grid items-start gap-3 p-4 lg:grid-cols-2 lg:gap-4">
                                <div className="flex min-h-0 flex-col gap-3">
                                    <div className="rounded-(--dashboard-radius-card) border border-(--dashboard-border) p-3">
                                        <p className="text-(length:--dashboard-font-small) font-semibold uppercase tracking-wide text-(--dashboard-muted)">
                                            Method / endpoint
                                        </p>
                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                            <span className="inline-flex rounded-md bg-(--dashboard-mutedBg) px-2 py-1 text-(length:--dashboard-font-small) font-bold text-(--dashboard-text)">
                                                GET
                                            </span>
                                            <code className="break-all text-(length:--dashboard-font-small) text-(--dashboard-text) sm:text-(length:--dashboard-font-p)">
                                                {usageUrl}
                                            </code>
                                        </div>
                                    </div>
                                    <div className="rounded-(--dashboard-radius-card) border border-(--dashboard-border) p-3">
                                        <p className="text-(length:--dashboard-font-small) font-semibold uppercase tracking-wide text-(--dashboard-muted)">
                                            Header
                                        </p>
                                        <p className="mt-2 text-(length:--dashboard-font-small) text-(--dashboard-text) sm:text-(length:--dashboard-font-p)">
                                            <code>X-Access-Token: YOUR_TOKEN</code>
                                        </p>
                                        <p className="mt-1 text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                            No request body required.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex min-h-0 flex-col gap-3">
                                    <CodePanel title="cURL example" code={creditsCurl} onCopied={flashCopyToast} />
                                    <CodePanel title="Response example" code={creditsResponse} onCopied={flashCopyToast} />
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className={cn(cardClass, 'overflow-hidden')}>
                        <div className="border-b border-(--dashboard-border) bg-(--dashboard-mutedBg)/60 px-4 py-2.5">
                            <h3 className="text-sm font-semibold text-(--dashboard-text) sm:text-(length:--dashboard-font-h4)">
                                Request log
                            </h3>
                            <p className="mt-0.5 text-xs text-(--dashboard-muted) sm:text-(length:--dashboard-font-p)">
                                Resources touched by the API (illustrative demo data).
                            </p>
                        </div>
                        <div className="p-3 sm:p-4">
                            {success ? (
                                <div
                                    className="mb-4 rounded-(--dashboard-radius-card) border border-(--dashboard-primary)/25 bg-(--dashboard-primary)/10 px-4 py-3 text-(length:--dashboard-font-p) text-(--dashboard-primary)"
                                    role="status"
                                >
                                    {success}
                                </div>
                            ) : null}
                            {logs.length === 0 ? (
                                <div className="rounded-(--dashboard-radius-card) bg-(--dashboard-mutedBg)/40 p-6 text-center text-(length:--dashboard-font-p) text-(--dashboard-muted) ring-1 ring-(--dashboard-border)">
                                    No requests yet. Successful API calls will show up here once wired to your backend.
                                </div>
                            ) : (
                                <>
                                    <div className="-mx-4 overflow-x-auto sm:mx-0">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="border-(--dashboard-border) hover:bg-transparent">
                                                    <TableHead className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wide text-(--dashboard-muted)">
                                                        #
                                                    </TableHead>
                                                    <TableHead className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wide text-(--dashboard-muted)">
                                                        Account
                                                    </TableHead>
                                                    <TableHead className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wide text-(--dashboard-muted)">
                                                        Resource
                                                    </TableHead>
                                                    <TableHead className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wide text-(--dashboard-muted)">
                                                        Outcome
                                                    </TableHead>
                                                    <TableHead className="text-(length:--dashboard-font-small) font-medium uppercase tracking-wide text-(--dashboard-muted)">
                                                        Completed
                                                    </TableHead>
                                                    <TableHead className="text-right text-(length:--dashboard-font-small) font-medium uppercase tracking-wide text-(--dashboard-muted)">
                                                        Action
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {pagedRows.map((row, idx) => (
                                                    <TableRow
                                                        key={row.id}
                                                        className="border-(--dashboard-border) hover:bg-(--dashboard-tableRowHover)"
                                                    >
                                                        <TableCell className="whitespace-nowrap text-(length:--dashboard-font-p) text-(--dashboard-muted)">
                                                            {(safePage - 1) * perPage + idx + 1}
                                                        </TableCell>
                                                        <TableCell className="text-(length:--dashboard-font-p) text-(--dashboard-text)">
                                                            <span className="block font-medium">{displayName}</span>
                                                            <span className="block text-(length:--dashboard-font-small) text-(--dashboard-muted)">
                                                                {authUser.email}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="max-w-md break-all text-(length:--dashboard-font-p) text-(--dashboard-text)">
                                                            {row.url}
                                                        </TableCell>
                                                        <TableCell className="whitespace-nowrap">
                                                            <span
                                                                className={cn(
                                                                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-(length:--dashboard-font-small) font-medium',
                                                                    statusPillClass(row.status),
                                                                )}
                                                            >
                                                                {row.status}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="whitespace-nowrap text-(length:--dashboard-font-p) text-(--dashboard-muted)">
                                                            {row.checkedAt}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="text-(--dashboard-danger) ring-1 ring-(--dashboard-danger)/25 hover:bg-(--dashboard-danger)/10"
                                                                onClick={() => deleteLog(row.id)}
                                                            >
                                                                Delete
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                    {totalPages > 1 ? (
                                        <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-mutedBg)/40 px-4 py-3 sm:flex-row">
                                            <p className="text-center text-(length:--dashboard-font-small) font-semibold text-(--dashboard-text) sm:text-left">
                                                Showing{' '}
                                                <span className="text-(--dashboard-primary)">{from}</span> to{' '}
                                                <span className="text-(--dashboard-primary)">{to}</span> of{' '}
                                                <span className="text-(--dashboard-primary)">{logs.length}</span> results
                                            </p>
                                            <nav
                                                className="flex w-full min-w-0 max-w-full justify-center overflow-x-auto [-webkit-overflow-scrolling:touch] pb-0.5 sm:justify-end"
                                                aria-label="Pagination"
                                            >
                                                <div className="inline-flex shrink-0 flex-nowrap items-center gap-1">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-8"
                                                    disabled={safePage <= 1}
                                                    onClick={() => setListPage(1)}
                                                    aria-label="First page"
                                                >
                                                    <ChevronsLeft className="size-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-8"
                                                    disabled={safePage <= 1}
                                                    onClick={() => setListPage((p) => Math.max(1, p - 1))}
                                                    aria-label="Previous page"
                                                >
                                                    <ArrowLeft className="size-4" />
                                                </Button>
                                                {pages.map((p, i) =>
                                                    p === 'ellipsis' ? (
                                                        <span
                                                            key={`e-${i}`}
                                                            className="px-2 text-(length:--dashboard-font-small) font-bold text-(--dashboard-muted)"
                                                        >
                                                            …
                                                        </span>
                                                    ) : (
                                                        <Button
                                                            key={p}
                                                            type="button"
                                                            variant={p === safePage ? 'default' : 'outline'}
                                                            size="sm"
                                                            className="min-w-8 px-2"
                                                            onClick={() => setListPage(p)}
                                                        >
                                                            {p}
                                                        </Button>
                                                    ),
                                                )}
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-8"
                                                    disabled={safePage >= totalPages}
                                                    onClick={() => setListPage((p) => Math.min(totalPages, p + 1))}
                                                    aria-label="Next page"
                                                >
                                                    <ArrowRight className="size-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-8"
                                                    disabled={safePage >= totalPages}
                                                    onClick={() => setListPage(totalPages)}
                                                    aria-label="Last page"
                                                >
                                                    <ChevronsRight className="size-4" />
                                                </Button>
                                                </div>
                                            </nav>
                                        </div>
                                    ) : null}
                                </>
                            )}
                        </div>
                    </div>
                )}
            </motion.div>
            {copyToast ? (
                <div
                    role="status"
                    className="pointer-events-none fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-(--dashboard-radius-card) bg-[color-mix(in_oklab,var(--dashboard-text)_88%,transparent)] px-3 py-2 text-(length:--dashboard-font-small) text-(--dashboard-card) shadow-lg ring-1 ring-(--dashboard-border)"
                >
                    Copied to clipboard
                </div>
            ) : null}
        </AdminPageShell>
    );
}
