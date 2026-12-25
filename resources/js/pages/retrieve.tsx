import { ArrowLeft02Icon, Download01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';

import { buttonVariants } from '@/components/ui/button';
import * as Card from '@/components/ui/card';
import { cn } from '@/lib/utils';

type RetrieveProps = {
    home: string;
    message: string | null;
    files: { name: string; url: string }[];
};

export default function Retrieve({ message, files, home }: RetrieveProps) {
    return (
        <Card.Root>
            <Card.Header>
                <Card.Title>Contenu du transfert</Card.Title>
            </Card.Header>
            <Card.Content className="space-y-4">
                {message && (
                    <pre className="rounded-md border bg-muted/40 p-3 font-sans text-sm wrap-anywhere whitespace-pre-wrap select-all">
                        {message}
                    </pre>
                )}
                {files.map((file) => (
                    <a
                        key={file.url}
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className={cn(
                            buttonVariants({ variant: 'outline', size: 'lg' }),
                            'w-full justify-between',
                        )}
                    >
                        <span className="truncate">{file.name}</span>
                        <HugeiconsIcon icon={Download01Icon} />
                    </a>
                ))}
            </Card.Content>
            <Card.Footer>
                <Link href={home} className={buttonVariants({ variant: 'ghost' })}>
                    <HugeiconsIcon icon={ArrowLeft02Icon} />
                    Retour à l’accueil
                </Link>
            </Card.Footer>
        </Card.Root>
    );
}
