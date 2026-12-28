import { Cancel01Icon, Sent02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

import * as FilePicker from '@/components/file-picker';
import * as Transfer from '@/components/transfer';
import * as Alert from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import * as Card from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import * as Progress from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import type { useUpload } from '@/hooks/use-upload';

export function UploadForm({
    upload,
    onReset,
    maxFiles,
}: {
    upload: ReturnType<typeof useUpload>;
    onReset: () => void;
    maxFiles: number;
}) {
    const { form, paused, submit, cancel } = upload;
    const { files, message } = form.data;
    const excessFiles = files.length - maxFiles;
    const error = Object.values(form.errors)[0];

    if (upload.processing) {
        const progress = upload.progress ?? 0;
        const uploading = files.length > 0 && progress < 100;

        return (
            <Transfer.Status>
                {files.length > 0 && (
                    <Progress.Root
                        className="mx-auto size-24 rounded-full p-1.5"
                        aria-label="Envoi"
                        value={progress}
                        locale="fr-FR"
                        style={{
                            background:
                                'conic-gradient(var(--primary) ' + progress + '%, var(--muted) 0)',
                        }}
                    >
                        <Progress.Value className="grid size-full place-items-center rounded-full bg-white font-heading text-2xl font-bold text-foreground" />
                    </Progress.Root>
                )}
                <Card.Title>
                    {paused
                        ? 'Envoi en pause'
                        : uploading
                          ? 'Envoi en cours'
                          : 'Traitement en cours'}
                </Card.Title>
                <Transfer.Contents files={files} message={message.trim()} />
                {paused && (
                    <Button size="xl" onClick={submit}>
                        Reprendre
                    </Button>
                )}
                {(uploading || paused) && (
                    <Button variant="ghost" size="lg" className="self-center" onClick={cancel}>
                        Annuler
                    </Button>
                )}
            </Transfer.Status>
        );
    }

    return (
        <Transfer.Form
            onSubmit={(event) => {
                event.preventDefault();
                void submit();
            }}
        >
            <div className="flex items-center justify-between gap-2 text-left">
                <div>
                    <Card.Title>Votre envoi</Card.Title>
                    <p
                        className="mt-1 text-sm text-muted-foreground max-sm:text-xs"
                        aria-live="polite"
                    >
                        {files.length ? (
                            <Transfer.Summary files={files} />
                        ) : (
                            'Texte seul ou avec fichiers'
                        )}
                    </p>
                </div>
                <FilePicker.AddButton />
            </div>
            {files.length > 0 && (
                <Transfer.List>
                    {files.map((file, i) => (
                        <Transfer.Item file={file} key={i}>
                            <Button
                                type="button"
                                variant="secondary"
                                size="icon-lg"
                                className="size-9 rounded-full text-muted-foreground hover:bg-red-50 hover:text-destructive"
                                aria-label={'Retirer ' + file.name}
                                onClick={() => {
                                    form.clearErrors();
                                    form.setData(
                                        'files',
                                        files.filter((_, index) => index !== i),
                                    );
                                }}
                            >
                                <Icon icon={Cancel01Icon} />
                            </Button>
                        </Transfer.Item>
                    ))}
                </Transfer.List>
            )}
            <div className="space-y-2">
                <Label htmlFor="message" className="text-sm font-semibold">
                    Message{' '}
                    {files.length > 0 && (
                        <span className="font-normal text-muted-foreground">(facultatif)</span>
                    )}
                </Label>
                <Textarea
                    ref={files.length === 0 ? focusMessage : undefined}
                    id="message"
                    name="message"
                    value={message}
                    onChange={(event) => {
                        form.clearErrors();
                        form.setData('message', event.target.value);
                    }}
                    placeholder="Écrivez ou collez du texte…"
                    className="max-h-40 min-h-22 overflow-y-auto rounded-2xl bg-slate-50 p-3 text-base md:text-base"
                />
            </div>
            {error && <Alert.Root variant="destructive">{error}</Alert.Root>}
            {excessFiles > 0 && (
                <Alert.Root variant="destructive">
                    Vous pouvez envoyer jusqu’à {maxFiles} fichiers. Retirez-en {excessFiles}.
                </Alert.Root>
            )}
            <Button
                type="submit"
                size="xl"
                className="umami--click--upload"
                disabled={excessFiles > 0 || (!files.length && !message.trim())}
            >
                <Icon icon={Sent02Icon} />
                <FilePicker.DropHint>Envoyer</FilePicker.DropHint>
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="lg"
                className="-mt-2 self-center"
                onClick={onReset}
            >
                Annuler
            </Button>
        </Transfer.Form>
    );
}

function focusMessage(textarea: HTMLTextAreaElement | null) {
    textarea?.focus();
}
