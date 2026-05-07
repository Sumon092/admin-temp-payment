import { defineConfig, loadEnv } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Host the browser must use for Vite + HMR (never "0.0.0.0").
 * Prefer VITE_LAN_HOST; otherwise infer from APP_URL when it clearly targets LAN/shared dev.
 */
function resolveDevLanHost(env) {
    const explicit = env.VITE_LAN_HOST?.trim();
    if (explicit) {
        return explicit;
    }

    const appUrl = env.APP_URL?.trim();
    if (!appUrl) {
        return '';
    }

    try {
        const { hostname } = new URL(appUrl);
        if (!hostname || !appUrlSuggestsLanAccess(hostname)) {
            return '';
        }
        return hostname;
    } catch {
        return '';
    }
}

function appUrlSuggestsLanAccess(hostname) {
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]') {
        return false;
    }
    // Herd / Valet — keep default Vite bind; TLS + host come from tooling.
    if (hostname.endsWith('.test')) {
        return false;
    }
    if (hostname.endsWith('.local') || hostname.endsWith('.lan')) {
        return true;
    }

    const ipv4 = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!ipv4) {
        // e.g. machine name on mDNS / corporate DNS — same Wi‑Fi sharing as IP.
        return true;
    }

    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 10) {
        return true;
    }
    if (a === 172 && b >= 16 && b <= 31) {
        return true;
    }
    if (a === 192 && b === 168) {
        return true;
    }
    // Tailscale / CGNAT-style ranges often used for remote LAN-like access.
    if (a === 100 && b >= 64 && b <= 127) {
        return true;
    }

    return false;
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const lanHost = resolveDevLanHost(env);
    const lanPort = Number.parseInt(env.VITE_PORT || '5173', 10) || 5173;

    return {
        plugins: [
            laravel({
                input: 'resources/js/app.tsx',
                refresh: true,
            }),
            react(),
            tailwindcss(),
        ],
        server: lanHost
            ? {
                  host: '0.0.0.0',
                  port: lanPort,
                  // If VITE_PORT is busy (e.g. another `npm run dev`), use the next free port.
                  // Do not set `origin` or `hmr.port`: laravel-vite-plugin writes `public/hot`
                  // from the real listen address + hmr.host after the server binds.
                  strictPort: false,
                  // @vite/client and module graph are cross-origin vs Laravel (different port).
                  // Allow any origin on the LAN so teammates can open the app via IP, hostname,
                  // or a URL that does not exactly match APP_URL in .env.
                  cors: true,
                  hmr: {
                      host: lanHost,
                  },
              }
            : {},
    };
});
