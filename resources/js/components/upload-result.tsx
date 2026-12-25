import { Add01Icon, ArrowDown01Icon, CheckmarkCircle01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';

import { CopyButton } from '@/components/copy-button';
import * as Transfer from '@/components/transfer';
import * as Alert from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import * as Card from '@/components/ui/card';
import * as Collapsible from '@/components/ui/collapsible';
import * as InputOTP from '@/components/ui/input-otp';
import type { UploadData } from '@/components/upload-form';
import { useClipboard } from '@/hooks/use-clipboard';

export function UploadResult({
    code,
    data,
    onReset,
}: {
    code: number;
    data: UploadData;
    onReset: () => void;
}) {
    const { files } = data;
    const message = data.message.trim();
    const url = new URL(`retrieve/${code}`, location.href).href;
    const clipboard = useClipboard();

    return (
        <Transfer.Status data-sent="" aria-live="polite">
            <Icon className="mx-auto text-primary" icon={CheckmarkCircle01Icon} size={48} />
            <div>
                <Card.Title>Transfert prêt</Card.Title>
                <p className="mt-2 text-muted-foreground">Code valable une heure</p>
            </div>
            <Link
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex justify-center gap-2 rounded-2xl hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                aria-label={'Ouvrir le transfert ' + code}
            >
                {String(code)
                    .split('')
                    .map((digit, i) => (
                        <InputOTP.Digit
                            className="motion-safe:animate-in motion-safe:duration-400 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
                            key={i}
                            style={{ animationDelay: i * 65 + 'ms' }}
                        >
                            {digit}
                        </InputOTP.Digit>
                    ))}
            </Link>
            {(files.length > 0 || message) && (
                <Collapsible.Root>
                    <Collapsible.Trigger className="group inline-flex cursor-pointer items-center gap-1 rounded-md py-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
                        <Icon
                            icon={ArrowDown01Icon}
                            size={16}
                            className="group-data-panel-open:rotate-180 motion-safe:transition-transform"
                        />
                        <span className="hidden group-data-panel-open:inline">
                            Masquer le détail
                        </span>
                        <span className="group-data-panel-open:hidden">
                            {files.length > 0 ? <Transfer.Summary files={files} /> : 'Message'}
                            {files.length > 0 && message && ' · Message'}
                        </span>
                    </Collapsible.Trigger>
                    <Collapsible.Content>
                        <Transfer.Contents files={files} message={message} />
                    </Collapsible.Content>
                </Collapsible.Root>
            )}
            {clipboard.error && <Alert.Root variant="destructive">{clipboard.error}</Alert.Root>}
            <CopyButton clipboard={clipboard} text={String(code)} copiedLabel="Code copié">
                Copier le code
            </CopyButton>
            <div className="flex flex-wrap justify-center">
                <CopyButton
                    clipboard={clipboard}
                    text={url}
                    copiedLabel="Lien copié"
                    render={<Button variant="ghost" size="lg" className="w-36 px-3" />}
                >
                    Copier le lien
                </CopyButton>
                <Button variant="ghost" size="lg" onClick={onReset}>
                    <Icon icon={Add01Icon} />
                    Nouvel envoi
                </Button>
            </div>
        </Transfer.Status>
    );
}
