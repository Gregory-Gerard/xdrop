import type { Attachment } from '@/components/transfer';

export type DownloadFile = Attachment & { url: string };

export const archiveChannelParam = 'id';
export const archiveMessages = { requestFiles: 'files', error: 'error' } as const;

export function archiveUrl(scope: string, channelId: string) {
    const url = new URL('xdrop.zip', scope);
    url.searchParams.set(archiveChannelParam, channelId);

    return url.href;
}

export function archiveEntries(files: DownloadFile[]) {
    const names = new Set<string>();

    return files.map(({ name, size, url }) => {
        const unique = uniqueFilename(name, names);

        return size === null ? { name: unique, url } : { name: unique, url, size };
    });
}

function uniqueFilename(name: string, names: Set<string>) {
    const filename = name.replaceAll(/[\\/:]/g, '_').replace(/^\.+$/, '_');
    const dot = filename.lastIndexOf('.');
    const base = dot > 0 ? filename.slice(0, dot) : filename;
    const extension = filename.slice(base.length);
    let candidate = filename;

    for (let suffix = 2; ; suffix++) {
        const key = candidate.normalize().toLowerCase();
        if (!names.has(key)) {
            names.add(key);

            return candidate;
        }

        candidate = `${base} (${suffix})${extension}`;
    }
}
