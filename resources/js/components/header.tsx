import { HelpCircleIcon, Settings01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon, type IconSvgElement } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { cn } from 'cn';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import * as Dialog from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { useBackgroundVideos } from '@/hooks/use-background-videos';

type BackgroundVideos = ReturnType<typeof useBackgroundVideos>;

export function Header({ home, videos }: { home: string; videos: BackgroundVideos }) {
    return (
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
            <div className="flex items-center gap-2">
                <Help />
                <Settings videos={videos} />
            </div>
        </header>
    );
}

function Help() {
    return (
        <HeaderDialog title="Comment ça marche ?" icon={HelpCircleIcon} variant="label">
            <Dialog.Description
                render={<div />}
                className="space-y-4 text-sm leading-relaxed text-foreground"
            >
                <p>
                    Déposez ou sélectionnez vos fichiers et dossiers. Chaque dossier est envoyé au
                    format ZIP. Vous pouvez aussi coller des fichiers ou écrire un message, seul ou
                    avec des fichiers. Cliquez ensuite sur « Envoyer ».
                </p>
                <p>
                    Partagez le lien ou le code à 6 caractères. Sur l’autre appareil, ouvrez «
                    Recevoir » et saisissez le code dans l’heure qui suit.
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
        </HeaderDialog>
    );
}

function Settings({ videos }: { videos: BackgroundVideos }) {
    return (
        <HeaderDialog title="Paramètres" icon={Settings01Icon} variant="icon">
            <Label className="min-h-11 cursor-pointer justify-between text-sm font-semibold has-disabled:cursor-not-allowed">
                Vidéos d’arrière-plan
                <Switch
                    checked={videos.enabled}
                    disabled={!videos.motionAllowed}
                    onCheckedChange={videos.change}
                />
            </Label>
            {!videos.motionAllowed && (
                <Dialog.Description className="text-sm">
                    Les vidéos sont désactivées car votre appareil limite les animations.
                </Dialog.Description>
            )}
        </HeaderDialog>
    );
}

function HeaderDialog({
    title,
    icon,
    variant,
    children,
}: {
    title: string;
    icon: IconSvgElement;
    variant: 'label' | 'icon';
    children: ReactNode;
}) {
    return (
        <Dialog.Root>
            <Dialog.Trigger
                render={
                    <Button
                        size="lg"
                        variant="ghost"
                        className={cn(
                            'h-11 rounded-full bg-white/95 text-foreground shadow-lg shadow-sky-950/10 backdrop-blur-lg hover:bg-white motion-safe:hover:-translate-y-0.5',
                            variant === 'icon' ? 'w-11 p-0' : 'max-md:w-11 max-md:p-0',
                        )}
                    />
                }
                aria-label={title}
            >
                <Icon icon={icon} className="size-5" />
                {variant === 'label' && <span className="max-md:hidden">{title}</span>}
            </Dialog.Trigger>
            <Dialog.Content className="max-h-[90dvh] gap-5 overflow-y-auto rounded-4xl p-6 text-sm shadow-2xl sm:max-w-100 sm:p-7">
                <Dialog.Header>
                    <Dialog.Title className="pr-10 text-2xl leading-tight font-bold tracking-tight">
                        {title}
                    </Dialog.Title>
                </Dialog.Header>
                {children}
            </Dialog.Content>
        </Dialog.Root>
    );
}
