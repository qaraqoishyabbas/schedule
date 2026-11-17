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
        includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-calendar.png', 'robots.txt'],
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
                    src: '/icons/calendar-icon-72x72.png',
                    sizes: '72x72',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-icon-96x96.png',
                    sizes: '96x96',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-icon-128x128.png',
                    sizes: '128x128',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-icon-144x144.png',
                    sizes: '144x144',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-icon-152x152.png',
                    sizes: '152x152',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-icon-180x180.png',
                    sizes: '180x180',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-icon-192x192.png',
                    sizes: '192x192',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-icon-256x256.png',
                    sizes: '256x256',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-icon-384x384.png',
                    sizes: '384x384',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-icon-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                },
                {
                    src: '/icons/calendar-maskable-192x192.png',
                    sizes: '192x192',
                    type: 'image/png',
                    purpose: 'maskable',
                },
                {
                    src: '/icons/calendar-maskable-512x512.png',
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
