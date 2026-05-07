export type AppToastVariant = 'success' | 'error';

export type AppToastEvent = {
    message: string;
    variant: AppToastVariant;
};

type Subscriber = (event: AppToastEvent) => void;

let subscriber: Subscriber | null = null;

export function subscribeAppToast(fn: Subscriber): () => void {
    subscriber = fn;

    return () => {
        subscriber = null;
    };
}

/** Fire-and-forget toast; no external package (works before/after host mounts). */
export function appToast(message: string, variant: AppToastVariant = 'success'): void {
    const t = message.trim();
    if (!t) {
        return;
    }
    subscriber?.({ message: t, variant });
}
