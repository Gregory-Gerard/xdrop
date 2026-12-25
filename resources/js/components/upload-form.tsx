import { Clock01Icon, Sent02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { InertiaFormProps } from '@inertiajs/react';
import type { SubmitEvent } from 'react';

import { FilePicker } from '@/components/file-picker';
import { Button } from '@/components/ui/button';
import * as Card from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import * as Progress from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';

const uploadError = 'Échec de l’envoi. Réessayez.';

export type UploadData = { files: File[]; message: string };

export function UploadForm({ form }: { form: InertiaFormProps<UploadData> }) {
    const error = Object.values(form.errors)[0];
    const progress = form.progress?.percentage ?? 0;

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        form.clearErrors();
        if (!form.data.files.length && !form.data.message.trim()) {
            form.setError('message', 'Ajoutez un fichier ou saisissez un message.');
            return;
        }

        form.transform((data) => ({ ...data, file_count: data.files.length }));
        form.post('upload', {
            showProgress: false,
            onSuccess: () => form.reset(),
            onHttpException({ status }) {
                if (status === 413) form.setError('files', 'Le transfert est trop volumineux.');
                else if (status === 429)
                    form.setError('message', 'Vous avez atteint la limite de 5 envois par minute.');
                else form.setError('message', uploadError);
                return false;
            },
            onNetworkError() {
                form.setError('message', uploadError);
                return false;
            },
        });
    }

    return (
        <Card.Root render={<form onSubmit={submit} />}>
            <Card.Header>
                <Card.Title>Nouveau transfert</Card.Title>
                <Card.Action className="flex items-center gap-1.5 self-center text-muted-foreground">
                    <HugeiconsIcon icon={Clock01Icon} size={14} />
                    Disponible 1 h
                </Card.Action>
            </Card.Header>
            <Card.Content className="space-y-5">
                <FilePicker
                    files={form.data.files}
                    onChange={(files) => form.setData('files', files)}
                    disabled={form.processing}
                />
                <div className="space-y-2">
                    <Label htmlFor="message" className="text-sm">
                        Message{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                            (facultatif)
                        </span>
                    </Label>
                    <Textarea
                        id="message"
                        name="message"
                        value={form.data.message}
                        onChange={(event) => form.setData('message', event.target.value)}
                        placeholder="Écrivez ou collez un message…"
                        disabled={form.processing}
                        className="max-h-60 min-h-24 px-3 text-base md:text-sm"
                    />
                </div>
                {error && (
                    <p role="alert" className="text-destructive">
                        {error}
                    </p>
                )}
            </Card.Content>
            <Card.Footer>
                {form.processing ? (
                    <Progress.Root value={progress} className="w-full">
                        <Progress.Label>
                            {progress === 100 ? 'Traitement en cours…' : 'Envoi en cours…'}
                        </Progress.Label>
                        <Progress.Value />
                    </Progress.Root>
                ) : (
                    <Button type="submit" size="lg" className="umami--click--upload w-full">
                        Envoyer <HugeiconsIcon icon={Sent02Icon} />
                    </Button>
                )}
            </Card.Footer>
        </Card.Root>
    );
}
