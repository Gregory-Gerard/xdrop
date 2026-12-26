import { HelpCircleIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { Landscape } from '@/components/landscape';
import { Button } from '@/components/ui/button';
import * as Card from '@/components/ui/card';
import * as Dialog from '@/components/ui/dialog';

export default function AppLayout({ home, children }: { home: string; children: ReactNode }) {
    return (
        <main className="relative isolate flex min-h-svh items-center justify-center px-4 pt-32 pb-18 text-sm md:justify-start md:pt-28 md:pb-24 md:pl-[clamp(36px,10vw,220px)] [@media(max-height:700px)]:pt-24 [@media(max-height:700px)]:pb-7 [@media(max-height:800px)]:has-data-panel:pt-24 [@media(max-height:800px)]:has-data-panel:pb-7">
            <header className="absolute inset-x-5 top-5 flex items-center justify-between sm:inset-x-[4vw] sm:top-[4vh]">
                <h1>
                    <Link
                        href={home}
                        className="group flex items-center gap-2 rounded-lg font-heading text-2xl leading-none font-bold tracking-tight text-white text-shadow-[0_1px_3px_rgba(0,40,98,0.22)] focus-visible:outline-2 focus-visible:outline-white md:text-3xl"
                    >
                        <img
                            src={`${home}/logo.png`}
                            alt=""
                            className="size-12 drop-shadow-md motion-safe:transition-transform motion-safe:duration-400 motion-safe:group-hover:-rotate-12 md:size-14"
                        />
                        xDrop
                    </Link>
                </h1>
                <Help />
            </header>
            <Landscape>
                <Card.Root className="block w-full max-w-96 min-w-0 rounded-4xl bg-transparent bg-linear-165 from-white to-white/95 p-3.5 text-sm shadow-[0_24px_70px_-12px_#1233615c,0_2px_6px_#0a214319] ring-white/85 backdrop-blur-lg has-data-dragging:shadow-2xl has-data-dragging:ring-5 has-data-dragging:shadow-primary/60 has-data-dragging:ring-white/70 motion-safe:transition motion-safe:duration-300 motion-safe:has-data-dragging:scale-102 md:max-w-104 md:p-5">
                    {children}
                </Card.Root>
            </Landscape>
        </main>
    );
}

function Help() {
    return (
        <Dialog.Root>
            <Dialog.Trigger
                render={
                    <Button
                        size="lg"
                        variant="ghost"
                        className="h-11 rounded-full bg-white/95 text-foreground shadow-lg shadow-sky-950/10 backdrop-blur-lg hover:bg-white motion-safe:hover:-translate-y-0.5 max-md:w-11 max-md:p-0"
                    />
                }
                aria-label="Comment ça marche ?"
            >
                <Icon icon={HelpCircleIcon} className="size-5" />
                <span className="max-md:hidden">Comment ça marche ?</span>
            </Dialog.Trigger>
            <Dialog.Content className="max-h-[90dvh] gap-5 overflow-y-auto rounded-4xl p-6 text-sm shadow-2xl sm:max-w-100 sm:p-7">
                <Dialog.Header>
                    <Dialog.Title className="pr-10 text-2xl leading-tight font-bold tracking-tight">
                        Comment ça marche ?
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Description
                    render={<div />}
                    className="space-y-4 text-sm leading-relaxed text-foreground"
                >
                    <p>
                        Déposez, collez ou sélectionnez vos fichiers. Ajoutez un message si vous le
                        souhaitez, puis cliquez sur « Envoyer ». Vous pouvez aussi envoyer du texte
                        seul.
                    </p>
                    <p>
                        Partagez le lien ou le code à quatre chiffres. Pour utiliser le code, ouvrez
                        « Recevoir » sur l’autre appareil dans l’heure qui suit.
                    </p>
                </Dialog.Description>
                <a
                    className="text-primary underline underline-offset-4"
                    href="https://github.com/Gregory-Gerard/xdrop/blob/main/README.md"
                    target="_blank"
                    rel="noreferrer"
                >
                    En savoir plus sur xDrop
                </a>
            </Dialog.Content>
        </Dialog.Root>
    );
}
