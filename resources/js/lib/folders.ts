type ZipEntry = { name: string; input: File } | { name: string; input?: never };

export class FolderError extends Error {}

export async function archiveFolder(files: File[]): Promise<File[]> {
    if (!files.length) throw new FolderError('Le dossier ne contient aucun fichier.');

    const [folder] = files[0].webkitRelativePath.split('/');
    const entries = files.map((input) => ({ name: input.webkitRelativePath, input }));

    return [await createZip(folder, entries)];
}

export async function readDrop(data: DataTransfer): Promise<File[]> {
    const items = Array.from(data.items)
        .filter((item) => item.kind === 'file')
        .map((item) => ({ entry: item.webkitGetAsEntry?.(), file: item.getAsFile() }));

    if (!items.length) {
        if (!data.files.length) throw new FolderError('Aucun fichier à ajouter.');

        return Array.from(data.files);
    }

    const files: File[] = [];
    for (const { entry, file } of items) {
        if (entry?.isDirectory) {
            const entries: ZipEntry[] = [];
            await readDirectory(entry as FileSystemDirectoryEntry, entry.name, entries);
            files.push(await createZip(entry.name, entries));
        } else if (file) {
            files.push(file);
        } else {
            throw new FolderError('Impossible de lire un fichier de la sélection.');
        }
    }

    return files;
}

async function createZip(folder: string, entries: ZipEntry[]) {
    for (const { name, input } of entries) {
        const parts = name.split('/');
        if (
            parts[0] !== folder ||
            (input && parts.length === 1) ||
            /^[a-z]:/i.test(name) ||
            name.includes('\\') ||
            parts.some((part) => !part || part === '.' || part === '..')
        ) {
            throw new FolderError('Le dossier contient un chemin de fichier invalide.');
        }
    }

    const { downloadZip } = await import('client-zip');
    const blob = await downloadZip(entries).blob();

    return new File([blob], `${folder}.zip`, { type: 'application/zip' });
}

async function readDirectory(
    directory: FileSystemDirectoryEntry,
    path: string,
    entries: ZipEntry[],
) {
    const reader = directory.createReader();
    const start = entries.length;

    while (true) {
        const batch = await new Promise<FileSystemEntry[]>((resolve, reject) =>
            reader.readEntries(resolve, reject),
        );
        if (!batch.length) break;

        for (const entry of batch) {
            const name = `${path}/${entry.name}`;
            if (entry.isDirectory) {
                await readDirectory(entry as FileSystemDirectoryEntry, name, entries);
            } else {
                const input = await new Promise<File>((resolve, reject) =>
                    (entry as FileSystemFileEntry).file(resolve, reject),
                );
                entries.push({ name, input });
            }
        }
    }

    if (entries.length === start) entries.push({ name: path });
}
