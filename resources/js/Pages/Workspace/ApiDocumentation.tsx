import { AdminPageShell, adminBreadcrumbs } from '@/components/admin/AdminPageShell';
import { Button, buttonVariants } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { PageProps } from '@/types';
import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowLeft, Copy } from 'lucide-react';
import { useCallback, useState, type ReactNode } from 'react';

export interface ApiDocumentationPageProps extends PageProps {
    appUrl: string;
}

const cardClass =
    'rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-(--dashboard-card) shadow-(--dashboard-shadow-card) min-w-0';

const codeShellClass =
    'rounded-(--dashboard-radius-card) border border-(--dashboard-border) bg-[color-mix(in_oklab,var(--dashboard-text)_92%,transparent)] text-(--dashboard-card) shadow-(--dashboard-shadow-card)';

function DocCodeBlock({ title, code }: { title: string; code: string }) {
    const [done, setDone] = useState(false);
    const onCopy = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(code.trim());
            setDone(true);
            window.setTimeout(() => setDone(false), 1200);
        } catch {
            /* ignore */
        }
    }, [code]);

    return (
        <div className={cn(codeShellClass, 'overflow-hidden')}>
            <div className="flex items-center justify-between border-b border-(--dashboard-card)/12 px-3 py-2">
                <p className="text-[11px] font-semibold text-(--dashboard-card)/85 sm:text-(length:--dashboard-font-small)">{title}</p>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 bg-(--dashboard-card)/10 px-2 text-xs font-semibold text-(--dashboard-card) hover:bg-(--dashboard-card)/18 sm:h-8 sm:gap-1.5 sm:px-2.5 sm:text-(length:--dashboard-font-small)"
                    onClick={onCopy}
                >
                    <Copy className="size-3 sm:size-3.5" aria-hidden />
                    {done ? 'Copied' : 'Copy'}
                </Button>
            </div>
            <pre className="overflow-x-auto p-3 text-xs leading-relaxed sm:p-3.5 sm:text-(length:--dashboard-font-small) sm:leading-relaxed">
                <code>{code}</code>
            </pre>
        </div>
    );
}

function SectionTitle({ children }: { children: ReactNode }) {
    return (
        <h2 className="text-base font-semibold tracking-tight text-(--dashboard-text) sm:text-(length:--dashboard-font-h3)">
            {children}
        </h2>
    );
}

function SubTitle({ children }: { children: ReactNode }) {
    return (
        <h3 className="text-sm font-semibold text-(--dashboard-text) sm:text-(length:--dashboard-font-h4)">{children}</h3>
    );
}

export default function ApiDocumentation({ appUrl }: ApiDocumentationPageProps) {
    const { auth } = usePage<ApiDocumentationPageProps>().props;
    const base = (appUrl || '').replace(/\/$/, '');
    const requestUrl = `${base}/api/v1/requests`;
    const usageUrl = `${base}/api/v1/usage`;

    const curlRequest = `curl -X POST \\
  ${requestUrl} \\
  -H "Content-Type: application/json" \\
  -H "X-Access-Token: YOUR_TOKEN" \\
  -d '{
    "targets": [
      "https://example.com/page1",
      "https://example.com/page2"
    ]
  }'`;

    const curlUsage = `curl -X GET \\
  ${usageUrl} \\
  -H "X-Access-Token: YOUR_TOKEN"`;

    const exampleRequest = `{
  "targets": [
    "https://example.com/page1",
    "https://example.com/page2"
  ]
}`;

    const exampleResponse = `{
  "ok": true,
  "completed": 2,
  "results": [
    { "target": "https://example.com/page1", "status": "completed" },
    { "target": "https://example.com/page2", "status": "failed" }
  ]
}`;

    const exampleUsageResponse = `{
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

    const errorExample = `{
  "ok": false,
  "error": "invalid_token",
  "message": "The access token is missing or not valid."
}`;

    return (
        <AdminPageShell title="API documentation" breadcrumbs={[...adminBreadcrumbs('API documentation', auth.user)]}>
            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 md:space-y-5"
            >
                <div className={cn(cardClass, 'overflow-hidden')}>
                    <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-(--dashboard-muted) sm:text-(length:--dashboard-font-small)">
                                Reference
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-(--dashboard-text) sm:text-(length:--dashboard-font-h4)">
                                HTTP API
                            </p>
                        </div>
                        <Link
                            href={route('api.index')}
                            className={cn(
                                buttonVariants({ variant: 'outline', size: 'sm' }),
                                'w-fit shrink-0 gap-1.5 border-(--dashboard-primary)/25 bg-(--dashboard-primary)/8 hover:bg-(--dashboard-primary)/12',
                            )}
                        >
                            <ArrowLeft className="size-3.5 sm:size-4" aria-hidden />
                            API workspace
                        </Link>
                    </div>
                </div>

                <article className={cn(cardClass, 'space-y-5 p-4 sm:space-y-6 sm:p-5')}>
                    <header className="space-y-2">
                        <h1 className="text-lg font-semibold tracking-tight text-(--dashboard-text) sm:text-(length:--dashboard-font-h2)">
                            REST API overview
                        </h1>
                        <p className="inline-flex rounded-md bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground sm:text-(length:--dashboard-font-small)">
                            Version 1
                        </p>
                        <p className="max-w-3xl text-sm leading-snug text-(--dashboard-muted) sm:text-(length:--dashboard-font-p) sm:leading-relaxed">
                            Versioned JSON endpoints for batch work and usage. Replace paths and payloads with your own product
                            semantics—this page documents a neutral starter contract you can adapt in your Laravel API routes.
                        </p>
                    </header>

                    <section className="space-y-3 sm:space-y-4">
                        <SectionTitle>Authentication</SectionTitle>
                        <p className="text-sm leading-snug text-(--dashboard-muted) sm:text-(length:--dashboard-font-p) sm:leading-relaxed">
                            Send a static access token on every request. Create or rotate tokens from the{' '}
                            <Link
                                href={route('api.index')}
                                className="font-semibold text-primary underline-offset-2 hover:underline"
                            >
                                API workspace
                            </Link>
                            .
                        </p>
                        <DocCodeBlock title="Header" code="X-Access-Token: YOUR_TOKEN" />
                    </section>

                    <section className="space-y-3 sm:space-y-4">
                        <SectionTitle>Submit batch requests</SectionTitle>
                        <p className="text-sm leading-snug text-(--dashboard-muted) sm:text-(length:--dashboard-font-p) sm:leading-relaxed">
                            Accepts a list of string targets (URLs, IDs, or any identifier your service understands). Work is processed
                            asynchronously in bounded chunks; clients should handle partial progress and retries with backoff.
                        </p>
                        <SubTitle>Endpoint</SubTitle>
                        <p className="font-mono text-(length:--dashboard-font-p) text-(--dashboard-text)">
                            <span className="mr-2 inline-flex rounded-md bg-primary px-2 py-0.5 text-(length:--dashboard-font-small) font-bold text-primary-foreground">
                                POST
                            </span>
                            <code>/api/v1/requests</code>
                        </p>
                        <SubTitle>Headers</SubTitle>
                        <div className="overflow-x-auto rounded-(--dashboard-radius-card) border border-(--dashboard-border)">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-(--dashboard-border) hover:bg-transparent">
                                        <TableHead className="text-(--dashboard-muted)">Parameter</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Type</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Required</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Description</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow className="border-(--dashboard-border)">
                                        <TableCell className="font-mono text-(length:--dashboard-font-small)">X-Access-Token</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p)">string</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p)">required</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p) text-(--dashboard-muted)">API token</TableCell>
                                    </TableRow>
                                    <TableRow className="border-(--dashboard-border)">
                                        <TableCell className="font-mono text-(length:--dashboard-font-small)">Content-Type</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p)">string</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p)">required</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p) text-(--dashboard-muted)">application/json</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                        <SubTitle>Body</SubTitle>
                        <div className="overflow-x-auto rounded-(--dashboard-radius-card) border border-(--dashboard-border)">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-(--dashboard-border) hover:bg-transparent">
                                        <TableHead className="text-(--dashboard-muted)">Parameter</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Type</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Required</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Description</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow className="border-(--dashboard-border)">
                                        <TableCell className="font-mono text-(length:--dashboard-font-small)">targets</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p)">string[]</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p)">required</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p) text-(--dashboard-muted)">
                                            Non-empty list of resources to process.
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                        <DocCodeBlock title="cURL example" code={curlRequest} />
                        <DocCodeBlock title="Example request" code={exampleRequest} />
                        <DocCodeBlock title="Example response" code={exampleResponse} />
                    </section>

                    <section className="space-y-3 sm:space-y-4">
                        <SectionTitle>Usage and quota</SectionTitle>
                        <p className="text-sm leading-snug text-(--dashboard-muted) sm:text-(length:--dashboard-font-p) sm:leading-relaxed">
                            Returns aggregate quota and optional per-plan balances. Shape the <code className="font-mono">plans</code>{' '}
                            array to mirror your billing model.
                        </p>
                        <SubTitle>Endpoint</SubTitle>
                        <p className="font-mono text-(length:--dashboard-font-p) text-(--dashboard-text)">
                            <span className="mr-2 inline-flex rounded-md bg-(--dashboard-mutedBg) px-2 py-0.5 text-(length:--dashboard-font-small) font-bold text-(--dashboard-text)">
                                GET
                            </span>
                            <code>/api/v1/usage</code>
                        </p>
                        <SubTitle>Headers</SubTitle>
                        <div className="overflow-x-auto rounded-(--dashboard-radius-card) border border-(--dashboard-border)">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-(--dashboard-border) hover:bg-transparent">
                                        <TableHead className="text-(--dashboard-muted)">Parameter</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Type</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Required</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Description</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow className="border-(--dashboard-border)">
                                        <TableCell className="font-mono text-(length:--dashboard-font-small)">X-Access-Token</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p)">string</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p)">required</TableCell>
                                        <TableCell className="text-(length:--dashboard-font-p) text-(--dashboard-muted)">API token</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                        <p className="text-(length:--dashboard-font-p) text-(--dashboard-muted)">No body on GET.</p>
                        <DocCodeBlock title="cURL example" code={curlUsage} />
                        <DocCodeBlock title="Example response" code={exampleUsageResponse} />
                        <div className="rounded-(--dashboard-radius-card) border border-(--dashboard-info)/30 bg-(--dashboard-info)/8 px-3 py-2.5 text-sm text-(--dashboard-text) sm:px-4 sm:text-(length:--dashboard-font-p)">
                            <strong className="text-(--dashboard-text)">Note:</strong>{' '}
                            <code className="font-mono">quota_remaining</code> should match the sum of active plan balances you expose in{' '}
                            <code className="font-mono">plans</code>.
                        </div>
                        <SubTitle>Response fields</SubTitle>
                        <div className="overflow-x-auto rounded-(--dashboard-radius-card) border border-(--dashboard-border)">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-(--dashboard-border) hover:bg-transparent">
                                        <TableHead className="text-(--dashboard-muted)">Field</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Type</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Description</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {[
                                        ['ok', 'boolean', 'Whether the call succeeded'],
                                        ['quota_remaining', 'number', 'Total remaining units across plans'],
                                        ['account_name', 'string', 'Human-readable account label'],
                                        ['plans', 'array', 'Active plans or allowances'],
                                    ].map(([field, type, desc]) => (
                                        <TableRow key={field} className="border-(--dashboard-border)">
                                            <TableCell className="font-mono text-(length:--dashboard-font-small)">{field}</TableCell>
                                            <TableCell className="text-(length:--dashboard-font-p)">{type}</TableCell>
                                            <TableCell className="text-(length:--dashboard-font-p) text-(--dashboard-muted)">{desc}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </section>

                    <section className="space-y-3 sm:space-y-4">
                        <SectionTitle>Errors</SectionTitle>
                        <p className="text-sm leading-snug text-(--dashboard-muted) sm:text-(length:--dashboard-font-p) sm:leading-relaxed">
                            Prefer conventional HTTP status codes plus a small JSON envelope for machine-readable errors.
                        </p>
                        <SubTitle>Example body</SubTitle>
                        <DocCodeBlock title="JSON" code={errorExample} />
                        <SubTitle>Status codes</SubTitle>
                        <div className="overflow-x-auto rounded-(--dashboard-radius-card) border border-(--dashboard-border)">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-(--dashboard-border) hover:bg-transparent">
                                        <TableHead className="text-(--dashboard-muted)">Code</TableHead>
                                        <TableHead className="text-(--dashboard-muted)">Description</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {[
                                        ['200 OK', 'Success'],
                                        ['400 Bad Request', 'Malformed input'],
                                        ['401 Unauthorized', 'Missing or invalid token'],
                                        ['403 Forbidden', 'Insufficient scope'],
                                        ['404 Not Found', 'Unknown resource'],
                                        ['429 Too Many Requests', 'Rate limited'],
                                        ['500 Internal Server Error', 'Unexpected server error'],
                                    ].map(([code, desc]) => (
                                        <TableRow key={code} className="border-(--dashboard-border)">
                                            <TableCell className="font-mono text-(length:--dashboard-font-small) text-(--dashboard-text)">
                                                {code}
                                            </TableCell>
                                            <TableCell className="text-(length:--dashboard-font-p) text-(--dashboard-muted)">{desc}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </section>
                </article>
            </motion.div>
        </AdminPageShell>
    );
}
