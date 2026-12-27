/// <reference lib="webworker" />

import { makeZip, predictLength } from 'client-zip';

import {
    archiveChannelParam,
    archiveEntries,
    archiveMessages,
    archiveUrl,
    type DownloadFile,
} from '@/lib/archive';

declare const self: ServiceWorkerGlobalScope;

self.addEventListener('fetch', (event) => {
    if (event.request.mode !== 'navigate') return;

    const url = new URL(event.request.url);
    const channelId = url.searchParams.get(archiveChannelParam);

    if (channelId && url.href === archiveUrl(self.registration.scope, channelId)) {
        event.respondWith(streamArchive(channelId, event.request.signal));
    }
});

async function streamArchive(channelId: string, signal: AbortSignal) {
    const channel = new BroadcastChannel(channelId);
    const files = await requestFiles(channel);

    if (!files.length) {
        channel.close();

        return new Response(null, { status: 204 });
    }

    const entries = archiveEntries(files);
    const headers = new Headers({
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${archiveFilename(new Date())}"`,
    });

    if (entries.every((entry) => entry.size !== undefined)) {
        headers.set('Content-Length', String(predictLength(entries)));
    }

    const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
    makeZip(streamFiles(entries, signal))
        .pipeTo(writable)
        .catch(() => {
            if (!signal.aborted) channel.postMessage(archiveMessages.error);
        })
        .finally(() => channel.close());

    return new Response(readable, { headers });
}

function requestFiles(channel: BroadcastChannel) {
    return new Promise<DownloadFile[]>((resolve) => {
        const fileListTimeout = setTimeout(() => resolve([]), 5000);

        channel.onmessage = ({ data }) => {
            clearTimeout(fileListTimeout);
            resolve(data);
        };
        channel.postMessage(archiveMessages.requestFiles);
    });
}

async function* streamFiles(entries: ReturnType<typeof archiveEntries>, signal: AbortSignal) {
    for (const { name, url, size } of entries) {
        if (size === 0) {
            yield { name, input: new Uint8Array() };
            continue;
        }

        const response = await fetch(url, { signal, cache: 'no-store' });
        if (!response.ok || !response.body) throw new Error('Download failed');

        yield { name, input: response.body, size };
    }
}

function archiveFilename(date: Date) {
    const timestamp = [
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
        date.getHours(),
        date.getMinutes(),
        date.getSeconds(),
    ]
        .map((part) => String(part).padStart(2, '0'))
        .join('');

    return `xdrop-${timestamp}.zip`;
}
