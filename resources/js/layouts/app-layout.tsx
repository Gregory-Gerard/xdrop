import type { ReactNode } from 'react';

import { Header } from '@/components/header';
import { Landscape } from '@/components/landscape';
import * as Card from '@/components/ui/card';
import { useBackgroundVideos } from '@/hooks/use-background-videos';

export default function AppLayout({ home, children }: { home: string; children: ReactNode }) {
    const videos = useBackgroundVideos();

    return (
        <main className="relative isolate flex min-h-svh items-center justify-center px-4 pt-32 pb-18 text-sm md:justify-start md:pt-28 md:pb-24 md:pl-[clamp(36px,10vw,220px)] [@media(max-height:700px)]:pt-24 [@media(max-height:700px)]:pb-7 [@media(max-height:800px)]:has-data-panel:pt-24 [@media(max-height:800px)]:has-data-panel:pb-7">
            <Header home={home} videos={videos} />
            <Landscape enabled={videos.enabled}>
                <Card.Root className="block w-full max-w-96 min-w-0 rounded-4xl bg-transparent bg-linear-165 from-white to-white/95 p-3.5 text-sm shadow-[0_24px_70px_-12px_#1233615c,0_2px_6px_#0a214319] ring-white/85 backdrop-blur-lg has-data-dragging:shadow-2xl has-data-dragging:ring-5 has-data-dragging:shadow-primary/60 has-data-dragging:ring-white/70 motion-safe:transition motion-safe:duration-300 motion-safe:has-data-dragging:scale-102 md:max-w-104 md:p-5">
                    {children}
                </Card.Root>
            </Landscape>
        </main>
    );
}
