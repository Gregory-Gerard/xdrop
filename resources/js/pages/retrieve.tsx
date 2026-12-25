import { ArrowLeft02Icon, Download01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';

import { CopyButton } from '@/components/copy-button';
import * as Transfer from '@/components/transfer';
import * as Alert from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import * as Card from '@/components/ui/card';
import { useClipboard } from '@/hooks/use-clipboard';

type RetrieveProps = {
    home: string;
    message: string | null;
    files: (Transfer.Attachment & { url: string })[];
};

export default function Retrieve({ message, files, home }: RetrieveProps) {
    const clipboard = useClipboard();

    return (
        <Transfer.Status>
            <Card.Title>Transfert reçu</Card.Title>
            <Transfer.Contents message={message} files={files}>
                {files.map((file) => (
                    <Transfer.Item key={file.url} file={file}>
                        <Button
                            nativeButton={false}
                            render={
                                <a
                                    href={file.url}
                                    aria-label={'Télécharger ' + file.name}
                                    target="_blank"
                                    rel="noreferrer"
                                    download={file.name}
                                />
                            }
                            size="icon-lg"
                            variant="secondary"
                            className="size-10 rounded-full text-primary hover:bg-blue-100"
                        >
                            <Icon icon={Download01Icon} className="size-5" />
                        </Button>
                    </Transfer.Item>
                ))}
            </Transfer.Contents>
            {clipboard.error && <Alert.Root variant="destructive">{clipboard.error}</Alert.Root>}
            {message && (
                <CopyButton clipboard={clipboard} text={message} copiedLabel="Message copié">
                    Copier le message
                </CopyButton>
            )}
            <Button
                nativeButton={false}
                className="self-center"
                render={<Link href={home} />}
                variant="ghost"
                size="lg"
            >
                <Icon icon={ArrowLeft02Icon} />
                Retour à l’accueil
            </Button>
        </Transfer.Status>
    );
}
