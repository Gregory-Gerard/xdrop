import { Cancel01Icon, File01Icon, Image01Icon, MusicNote01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type FilePickerProps = {
    files: File[];
    onChange: (files: File[]) => void;
    disabled: boolean;
};

export function FilePicker({ files, onChange, disabled }: FilePickerProps) {
    const [dragging, setDragging] = useState(false);

    useEffect(() => {
        function onDragOver(event: DragEvent) {
            if (!event.dataTransfer?.types.includes('Files')) return;
            event.preventDefault();
            setDragging(true);
        }

        function onDragLeave(event: DragEvent) {
            if (!event.relatedTarget) setDragging(false);
        }

        function onDrop(event: DragEvent) {
            event.preventDefault();
            setDragging(false);
            if (disabled || !event.dataTransfer?.files.length) return;
            onChange(Array.from(event.dataTransfer.files));
        }

        function onPaste(event: ClipboardEvent) {
            if (disabled || !event.clipboardData?.files.length) return;
            event.preventDefault();
            onChange(Array.from(event.clipboardData.files));
        }

        const controller = new AbortController();
        const { signal } = controller;
        window.addEventListener('dragover', onDragOver, { signal });
        window.addEventListener('dragleave', onDragLeave, { signal });
        window.addEventListener('drop', onDrop, { signal });
        window.addEventListener('paste', onPaste, { signal });
        return () => controller.abort();
    }, [disabled, onChange]);

    return (
        <div className="space-y-2">
            <input
                id="files"
                type="file"
                multiple
                hidden
                disabled={disabled}
                onChange={(event) => {
                    onChange(Array.from(event.currentTarget.files!));
                    event.currentTarget.value = '';
                }}
            />
            <Button
                variant="outline"
                nativeButton={false}
                render={<label htmlFor="files" aria-labelledby="file-action" />}
                disabled={disabled}
                className={cn(
                    'h-40 w-full cursor-pointer flex-col gap-1 border-dashed border-foreground/25 bg-muted/25 text-sm',
                    dragging && 'border-foreground bg-muted',
                )}
            >
                <span aria-hidden className="mb-3 flex items-end text-muted-foreground">
                    <HugeiconsIcon
                        icon={Image01Icon}
                        className="size-9 -rotate-12 rounded-md border bg-background p-2 shadow-xs"
                    />
                    <HugeiconsIcon
                        icon={File01Icon}
                        className="z-10 -mx-2 size-11 -translate-y-1 rounded-md border bg-background p-2.5 text-foreground shadow-sm"
                    />
                    <HugeiconsIcon
                        icon={MusicNote01Icon}
                        className="size-9 rotate-12 rounded-md border bg-background p-2 shadow-xs"
                    />
                </span>
                <span id="file-action">
                    {dragging ? 'Déposez vos fichiers ici' : 'Ajoutez vos fichiers'}
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                    Glissez-déposez ou collez · 10 Go max.
                </span>
            </Button>
            {files.length > 0 && (
                <ul className="divide-y">
                    {files.map((file, index) => (
                        <li key={index} className="flex items-center gap-2 py-1">
                            <HugeiconsIcon icon={File01Icon} size={16} />
                            <span className="flex-1 truncate">{file.name}</span>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Retirer ${file.name}`}
                                disabled={disabled}
                                onClick={() => onChange(files.filter((_, i) => i !== index))}
                            >
                                <HugeiconsIcon icon={Cancel01Icon} />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
