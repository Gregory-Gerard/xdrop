import { Download01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useEffect, useState } from 'react';

import * as Alert from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { archiveMessages, archiveUrl, type DownloadFile } from '@/lib/archive';

type DownloadAllButtonProps = {
    files: DownloadFile[];
    workerUrl: string;
};

export function DownloadAllButton({ files, workerUrl }: DownloadAllButtonProps) {
    const [href, setHref] = useState<string>();
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        const channel = new BroadcastChannel(crypto.randomUUID());

        channel.onmessage = ({ data }) => {
            if (data === archiveMessages.requestFiles) channel.postMessage(files);
            if (data === archiveMessages.error) setFailed(true);
        };

        async function registerWorker() {
            const registration = await navigator.serviceWorker.register(workerUrl, {
                type: 'module',
            });
            if (controller.signal.aborted) return;

            const worker = registration.active ?? registration.waiting ?? registration.installing;

            function updateDownloadLink() {
                if (worker?.state === 'activated') {
                    setHref(archiveUrl(registration.scope, channel.name));
                } else if (!worker || worker.state === 'redundant') {
                    setFailed(true);
                }
            }

            worker?.addEventListener('statechange', updateDownloadLink, {
                signal: controller.signal,
            });
            updateDownloadLink();
        }

        registerWorker().catch(() => setFailed(true));

        return () => {
            controller.abort();
            channel.close();
        };
    }, [files, workerUrl]);

    return (
        <>
            <Button
                nativeButton={false}
                render={<a href={href} aria-label="Tout télécharger au format ZIP" />}
                disabled={!href}
                size="xl"
                onClick={() => setFailed(false)}
            >
                <Icon icon={Download01Icon} />
                Tout télécharger
            </Button>
            {failed && (
                <Alert.Root variant="destructive">
                    Impossible de créer le ZIP. Téléchargez les fichiers un par un.
                </Alert.Root>
            )}
        </>
    );
}
