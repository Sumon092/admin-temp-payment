import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';

export type BreadcrumbItem = { label: string; href?: string };

export function Breadcrumbs({
    items,
    className,
}: {
    items: BreadcrumbItem[];
    className?: string;
}) {
    if (items.length === 0) return null;
    return (
        <nav aria-label="Breadcrumb" className={cn('flex flex-wrap items-center gap-1', className)}>
            <ol className="flex flex-wrap items-center gap-1 text-[length:var(--dashboard-font-small)] text-[var(--dashboard-muted)]">
                {items.map((item, i) => (
                    <Fragment key={`${item.label}-${i}`}>
                        {i > 0 && (
                            <ChevronRight
                                className="size-3.5 shrink-0 opacity-60"
                                aria-hidden
                            />
                        )}
                        <li className="inline-flex items-center">
                            {item.href && i < items.length - 1 ? (
                                <Link
                                    href={item.href}
                                    className="hover:text-[var(--dashboard-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dashboard-primary)] rounded-sm"
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <span
                                    className={
                                        i === items.length - 1
                                            ? 'font-medium text-[var(--dashboard-text)]'
                                            : undefined
                                    }
                                >
                                    {item.label}
                                </span>
                            )}
                        </li>
                    </Fragment>
                ))}
            </ol>
        </nav>
    );
}
