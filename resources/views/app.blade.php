<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        <script>
            (function () {
                try {
                    var mode = localStorage.getItem('dashboard:color-mode');
                    var dark = false;
                    if (mode === 'dark') dark = true;
                    else if (mode === 'light') dark = false;
                    else if (mode === 'system') {
                        dark = window.matchMedia(
                            '(prefers-color-scheme: dark)',
                        ).matches;
                    }
                    // No stored preference or unknown value: default light
                    document.documentElement.classList.toggle('dark', dark);
                } catch (e) {}
            })();
        </script>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        {{-- Single entry: all pages load via import.meta.glob in app.tsx; a second @vite() path is not in the manifest and breaks prod + can drop styles. --}}
        @vite(['resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
