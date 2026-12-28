import { HttpResponseError } from '@inertiajs/core';
import { useForm } from '@inertiajs/react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { useLandscape } from '@/components/landscape';
import { cancelUpload, startUpload } from '@/lib/direct-upload';

export type UploadData = { files: File[]; message: string };

export function useUpload() {
    const form = useForm<UploadData>(() => ({ files: [], message: '' }));
    const landscape = useLandscape();
    const [progress, setProgress] = useState<number | null>(null);
    const [paused, setPaused] = useState(false);
    const controller = useRef<AbortController | null>(null);
    const upload = useRef<Awaited<ReturnType<typeof startUpload>> | null>(null);

    const resume = useEffectEvent(() => {
        void submit();
    });

    useEffect(() => () => controller.current?.abort(), []);

    useEffect(() => {
        if (!paused) return;

        window.addEventListener('online', resume);

        return () => window.removeEventListener('online', resume);
    }, [paused]);

    async function submit() {
        form.clearErrors();
        setPaused(false);
        landscape.send();
        const { files } = form.data;

        if (files.length) {
            controller.current ??= new AbortController();
            const { signal } = controller.current;
            setProgress((value) => value ?? 0);

            for (let attempt = 0; ; attempt++) {
                try {
                    upload.current ??= await startUpload(files, signal);
                    await upload.current.send(setProgress);
                    break;
                } catch (error) {
                    if (signal.aborted) return;

                    if (error instanceof HttpResponseError && error.response.status < 500) {
                        cancel();
                        const { status, data } = error.response;
                        if (status === 422) form.setError('files', JSON.parse(data).message);
                        else form.setError('files', uploadError(status));

                        return;
                    }

                    if (!navigator.onLine || attempt === 3) {
                        setPaused(true);

                        return;
                    }

                    await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
                    if (signal.aborted) return;
                }
            }

            if (signal.aborted) return;
            setProgress(100);
        }

        form.transform(({ message }) => ({ message }));
        form.post(upload.current ? `/uploads/${upload.current.id}/complete` : '/upload', {
            showProgress: false,
            onSuccess: () => {
                upload.current = null;
                controller.current = null;
                setProgress(null);
            },
            onCancel: cancel,
            onError: cancel,
            onHttpException({ status }) {
                if (status >= 500 && upload.current) {
                    setPaused(true);

                    return false;
                }

                cancel();
                form.setError('files', uploadError(status));

                return false;
            },
            onNetworkError() {
                if (upload.current) setPaused(true);
                else {
                    landscape.reset();
                    form.setError('message', uploadError());
                }

                return false;
            },
        });
    }

    function cancel() {
        controller.current?.abort();
        controller.current = null;
        if (upload.current) void cancelUpload(upload.current.id).catch(() => {});
        upload.current = null;
        setProgress(null);
        setPaused(false);
        landscape.reset();
    }

    return {
        form,
        progress,
        paused,
        processing: progress !== null || form.processing,
        submit,
        cancel,
    };
}

function uploadError(status?: number) {
    if (status === 413) return 'Le transfert est trop volumineux.';
    if (status === 429) return 'Vous avez atteint la limite de 5 envois par minute.';
    if (status === 403 || status === 419) return 'L’envoi a expiré. Actualisez la page.';

    return 'Échec de l’envoi. Réessayez.';
}
