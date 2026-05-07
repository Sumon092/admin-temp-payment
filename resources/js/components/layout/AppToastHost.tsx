import { subscribeAppToast } from '@/lib/app-toast';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

type ToastItem = {
    id: number;
    message: string;
    variant: 'success' | 'error';
};

export function AppToastHost() {
    const [items, setItems] = useState<ToastItem[]>([]);

    useEffect(() => {
        return subscribeAppToast(({ message, variant }) => {
            const id = Date.now() + Math.random();
            setItems((prev) => [...prev, { id, message, variant }]);
            window.setTimeout(() => {
                setItems((prev) => prev.filter((x) => x.id !== id));
            }, 4200);
        });
    }, []);

    if (typeof document === 'undefined') {
        return null;
    }

    return createPortal(
        <div
            className="pointer-events-none fixed inset-x-0 top-4 z-[300] flex flex-col items-center gap-2 px-4"
            aria-live="polite"
        >
            <AnimatePresence mode="popLayout">
                {items.map((t) => (
                    <motion.div
                        key={t.id}
                        role="status"
                        layout
                        initial={{ opacity: 0, y: -10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.96 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className={cn(
                            'pointer-events-auto flex max-w-md items-start gap-2.5 rounded-(--dashboard-radius-lg) border border-(--dashboard-border) bg-(--dashboard-card) px-4 py-3 text-(--dashboard-text) shadow-(--dashboard-shadow-card)',
                            t.variant === 'success'
                                ? 'border-l-[3px] border-l-(--dashboard-success)'
                                : 'border-l-[3px] border-l-(--dashboard-danger)',
                        )}
                    >
                        {t.variant === 'success' ? (
                            <CheckCircle2
                                className="mt-0.5 size-4 shrink-0 text-(--dashboard-success)"
                                strokeWidth={2}
                                aria-hidden
                            />
                        ) : (
                            <XCircle
                                className="mt-0.5 size-4 shrink-0 text-(--dashboard-danger)"
                                strokeWidth={2}
                                aria-hidden
                            />
                        )}
                        <p className="min-w-0 flex-1 text-(length:--dashboard-font-p) leading-snug">
                            {t.message}
                        </p>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>,
        document.body,
    );
}
