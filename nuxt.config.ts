export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    ssr: false,
    devtools: {enabled: true},
    modules: ['@nuxt/ui', '@vite-pwa/nuxt'],
    experimental: {
        payloadExtraction: 'client',
    },
    css: ['~/assets/css/main.css'],
    pwa: {
        strategies: 'generateSW',
        registerType: 'autoUpdate',
        registerWebManifestInRouteRules: true,
        includeAssets: ['favicon.ico', 'favicon.svg', 'robots.txt'],
        manifest: {
            name: 'График календарь',
            short_name: 'График',
            description: 'График смен',
            display: 'standalone',
            start_url: '/',
            scope: '/',
            lang: 'ru',
            background_color: '#ffffff',
            theme_color: '#ffffff',
            icons: [
                {
                    src: '/pwa-192x192.png',
                    sizes: '192x192',
                    type: 'image/png',
                },
                {
                    src: '/pwa-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                },
                {
                    src: '/pwa-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable',
                },
            ],
        },
        workbox: {
            navigateFallback: '/',
            cleanupOutdatedCaches: true,
            globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest,json,txt}'],
        },
        devOptions: {
            enabled: false,
            type: 'module',
        },
    },
})
