import '../css/app.css';
import './bootstrap';

import { AppToastHost } from '@/components/layout/AppToastHost';
import { InertiaFlashToasts } from '@/components/layout/InertiaFlashToasts';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import { TooltipProvider } from '@/components/ui/tooltip';
import type { PageProps } from '@/types';
import { createInertiaApp, Head, usePage } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

function BrandingHead() {
    const { branding } = usePage<PageProps>().props;
    const href = branding.favicon_url?.trim();
    if (!href) {
        return null;
    }
    return (
        <Head>
            <link rel="icon" href={href} key={href} />
        </Head>
    );
}

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ThemeProvider>
                <TooltipProvider delay={200}>
                    <AppToastHost />
                    <App {...props}>
                        {({ Component, key, props: pageProps }) => (
                            <>
                                <BrandingHead />
                                <InertiaFlashToasts />
                                <Component key={key} {...pageProps} />
                            </>
                        )}
                    </App>
                </TooltipProvider>
            </ThemeProvider>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});
