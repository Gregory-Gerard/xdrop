import { http } from '@inertiajs/react';

type UploadPlan = { id: string; partSize: number; urls: string[][] };

export async function startUpload(files: File[], signal: AbortSignal) {
    const response = await http.getClient().request({
        method: 'post',
        url: '/uploads',
        headers: { Accept: 'application/json' },
        data: { files: files.map(({ name, size }) => ({ name, size })) },
        signal,
    });
    const { id, partSize, urls }: UploadPlan = JSON.parse(response.data);
    const total = files.reduce((bytes, file) => bytes + file.size, 0);
    const parts = urls.flatMap((links, index) =>
        links.map((url, number) => ({
            url,
            body:
                links.length === 1
                    ? files[index]
                    : files[index].slice(number * partSize, (number + 1) * partSize),
            loaded: 0,
            done: false,
        })),
    );

    async function send(onProgress: (progress: number) => void) {
        const pending = parts.filter((part) => !part.done).values();
        let failed = false;

        function updateProgress() {
            if (signal.aborted) return;

            const loaded = parts.reduce((bytes, part) => bytes + part.loaded, 0);
            onProgress(total ? Math.min(99, Math.floor((100 * loaded) / total)) : 0);
        }

        async function sendPendingParts() {
            for (const part of pending) {
                if (failed || signal.aborted) return;

                try {
                    await http.getClient().request({
                        method: 'put',
                        url: part.url,
                        data: part.body,
                        headers: { 'Content-Type': 'application/octet-stream' },
                        signal: AbortSignal.any([signal]),
                        onUploadProgress({ loaded }) {
                            part.loaded = loaded;
                            updateProgress();
                        },
                    });
                    part.loaded = part.body.size;
                    part.done = true;
                } catch (error) {
                    failed = true;
                    part.loaded = 0;
                    throw error;
                } finally {
                    updateProgress();
                }
            }
        }

        const results = await Promise.allSettled(Array.from({ length: 3 }, sendPendingParts));
        const failure = results.find((result) => result.status === 'rejected');
        if (failure) throw failure.reason;
    }

    return { id, send };
}

export function cancelUpload(id: string) {
    return http.getClient().request({ method: 'delete', url: `/uploads/${id}` });
}
