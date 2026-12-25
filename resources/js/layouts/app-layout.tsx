import { HelpCircleIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

export default function AppLayout({ home, children }: { home: string; children: ReactNode }) {
    return (
        <main className="mx-auto flex min-h-svh max-w-lg flex-col justify-center gap-5 px-4 py-8">
            <header className="flex items-center justify-between pb-1">
                <h1>
                    <Link
                        href={home}
                        className="flex items-center gap-2 text-2xl font-semibold tracking-tight"
                    >
                        <img src={`${home}/logo.png`} alt="" className="size-9" />
                        xDrop
                    </Link>
                </h1>
                <a
                    href="https://github.com/Gregory-Gerard/xdrop/blob/main/README.md"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                >
                    <HugeiconsIcon icon={HelpCircleIcon} size={16} />
                    Comment ça marche ?
                </a>
            </header>
            {children}
        </main>
    );
}
