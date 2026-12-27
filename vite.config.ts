import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/app.tsx',
                'resources/js/archive-worker.ts',
            ],
            refresh: true,
        }),
        inertia({ ssr: false }),
        react(),
        tailwindcss(),
    ],
    optimizeDeps: { entries: ['resources/js/**/*.tsx'] },
    resolve: { tsconfigPaths: true },
});
