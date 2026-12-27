import { ArrowLeft02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Head, Link } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import * as Card from '@/components/ui/card';

type NotFoundProps = {
    home: string;
    resource: 'page' | 'transfer';
};

export default function NotFound({ home, resource }: NotFoundProps) {
    const { title, description, href, action } = {
        page: {
            title: 'Page introuvable',
            description: null,
            href: home,
            action: 'Retour à l’accueil',
        },
        transfer: {
            title: 'Transfert introuvable ou expiré',
            description: 'Vérifiez le lien ou demandez un nouvel envoi.',
            href: `${home}?tab=receive`,
            action: 'Saisir un autre code',
        },
    }[resource];

    return (
        <section className="p-1.5 text-center md:p-2">
            <Head title={`${title} | xDrop`} />
            <div className="relative mt-2 mb-5">
                <img
                    src={`${home}/images/not-found.svg`}
                    alt="Erreur 404"
                    width={440}
                    height={174}
                    className="relative left-1/2 w-11/9 max-w-none -translate-x-1/2"
                />
                <img
                    src={`${home}/logo.png`}
                    alt=""
                    className="absolute top-[10%] left-1/2 w-[37%] -translate-x-1/2 -rotate-7 drop-shadow-[0_7px_5px_#2173e11f] motion-safe:animate-mascot"
                />
            </div>
            <Card.Title className="text-balance">{title}</Card.Title>
            {description && (
                <Card.Description className="mt-2 text-sm leading-normal text-balance">
                    {description}
                </Card.Description>
            )}
            <Button
                nativeButton={false}
                render={<Link href={href} />}
                size="xl"
                className="mt-6 md:mt-7.5"
            >
                <Icon icon={ArrowLeft02Icon} className="size-5" />
                {action}
            </Button>
        </section>
    );
}
