import { createInertiaApp } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';

createInertiaApp({
    pages: './pages',
    layout: () => AppLayout,
    strictMode: true,
});
