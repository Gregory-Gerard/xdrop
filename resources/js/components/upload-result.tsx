import { Copy01Icon, Share01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import * as Card from '@/components/ui/card';

export function UploadResult({ code, onReset }: { code: number; onReset: () => void }) {
    const url = new URL(`retrieve/${code}`, location.href).href;
    const canShare = navigator.canShare?.({ url });
    const [shareStatus, setShareStatus] = useState('');

    async function share() {
        try {
            if (canShare) return await navigator.share({ url });
            await navigator.clipboard.writeText(url);
            setShareStatus('Lien copié');
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') return;
            setShareStatus(
                'Partage impossible. Cliquez sur le code et copiez l’adresse de la page.',
            );
        }
    }

    return (
        <Card.Root className="text-center" aria-live="polite">
            <Card.Header>
                <Card.Title>Transfert envoyé</Card.Title>
                <Card.Description>Ce code est valable une heure.</Card.Description>
            </Card.Header>
            <Card.Content>
                <Link
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-4xl font-semibold tracking-widest tabular-nums hover:underline"
                >
                    {code}
                </Link>
            </Card.Content>
            <Card.Footer className="flex-wrap justify-center gap-2">
                <Button variant="outline" size="lg" onClick={onReset}>
                    Nouvel envoi
                </Button>
                <Button size="lg" onClick={share}>
                    <HugeiconsIcon icon={canShare ? Share01Icon : Copy01Icon} />
                    {canShare ? 'Partager le lien' : 'Copier le lien'}
                </Button>
                {shareStatus && <p className="w-full">{shareStatus}</p>}
            </Card.Footer>
        </Card.Root>
    );
}
