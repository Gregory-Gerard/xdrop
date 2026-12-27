import { Add01Icon, ArrowDown01Icon, FileAddIcon, FolderAddIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { cn } from 'cn';
import {
    createContext,
    use,
    useEffect,
    useEffectEvent,
    useRef,
    useState,
    type ChangeEvent,
    type ReactNode,
} from 'react';

import { Folder } from '@/components/folder';
import { useLandscape } from '@/components/landscape';
import { Button, buttonVariants } from '@/components/ui/button';
import * as ButtonGroup from '@/components/ui/button-group';
import * as DropdownMenu from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { archiveFolder, FolderError, readDrop } from '@/lib/folders';

type PickerProps = {
    onFiles: (files: File[]) => void;
    onError: (message: string) => void;
    disabled: boolean;
    children: ReactNode;
};

export function Root({ onFiles, onError, children, disabled }: PickerProps) {
    const fileInput = useRef<HTMLInputElement>(null);
    const folderInput = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const [preparing, setPreparing] = useState(false);
    const landscape = useLandscape();

    async function prepare(selection: Promise<File[]>) {
        setPreparing(true);

        try {
            onFiles(await selection);
        } catch (error) {
            onError(
                error instanceof FolderError
                    ? error.message
                    : 'Impossible d’ajouter la sélection. Vérifiez que les fichiers sont accessibles.',
            );
        } finally {
            setPreparing(false);
        }
    }

    function selectFiles(event: ChangeEvent<HTMLInputElement>) {
        const input = event.currentTarget;
        const files = Array.from(input.files!);
        input.value = '';

        if (!files.length && !input.webkitdirectory) return;

        landscape.drop();
        if (input.webkitdirectory) void prepare(archiveFolder(files));
        else onFiles(files);
    }

    const canPick = useEffectEvent(
        () => !disabled && !preparing && !document.querySelector('[role="dialog"][data-open]'),
    );

    const addFiles = useEffectEvent((event: Event, data: DataTransfer | null) => {
        if (!data || (!data.files.length && !data.types.includes('Files'))) return;

        event.preventDefault();
        if (!canPick()) return;

        if (event.type === 'drop') {
            landscape.drop();
            void prepare(readDrop(data));
        } else {
            onFiles(Array.from(data.files));
        }
    });

    useEffect(() => {
        if (!dragging) return;

        landscape.startDrag();

        return landscape.endDrag;
    }, [dragging, landscape]);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        window.addEventListener(
            'dragover',
            (event) => {
                if (!event.dataTransfer?.types.includes('Files')) return;

                event.preventDefault();
                setDragging(canPick());
            },
            { signal },
        );

        window.addEventListener(
            'dragleave',
            (event) => {
                if (!event.relatedTarget) setDragging(false);
            },
            { signal },
        );

        window.addEventListener('dragend', () => setDragging(false), { signal });
        window.addEventListener('blur', () => setDragging(false), { signal });

        window.addEventListener(
            'drop',
            (event) => {
                setDragging(false);
                addFiles(event, event.dataTransfer);
            },
            { signal },
        );

        window.addEventListener('paste', (event) => addFiles(event, event.clipboardData), {
            signal,
        });

        return () => controller.abort();
    }, []);

    return (
        <PickerContext
            value={{
                state: { dragging },
                actions: {
                    openFiles: () => fileInput.current?.click(),
                    openFolder: () => folderInput.current?.click(),
                },
            }}
        >
            <input
                id="upload-files"
                ref={fileInput}
                hidden
                type="file"
                multiple
                onChange={selectFiles}
            />
            <input ref={folderInput} hidden type="file" webkitdirectory="" onChange={selectFiles} />
            <div inert={preparing} data-dragging={dragging || undefined}>
                {children}
            </div>
            {preparing && (
                <output className="absolute inset-0 z-10 grid place-items-center bg-white/90 text-base font-semibold">
                    Préparation en cours…
                </output>
            )}
        </PickerContext>
    );
}

export function DropZone({ maxFiles }: { maxFiles: number }) {
    return (
        <div className="group/picker w-full">
            <Label
                htmlFor="upload-files"
                className="cursor-pointer flex-col gap-0 pt-11 pb-7 md:pt-14"
            >
                <Folder />
                <strong className="font-heading text-2xl leading-tight font-bold tracking-tighter md:text-3xl">
                    <DropHint>Déposez vos fichiers</DropHint>
                </strong>
                <span className="mt-2 text-sm tracking-tight text-muted-foreground">
                    Jusqu’à {maxFiles} fichiers · Disponibles 1 h
                </span>
            </Label>
            <SplitButton
                label="Choisir des fichiers"
                className={cn(
                    buttonVariants({ size: 'xl' }),
                    'gap-0 px-0 group-hover/picker:shadow-lg group-hover/picker:shadow-primary/20 motion-safe:group-hover/picker:-translate-y-0.5 max-[360px]:text-sm',
                )}
            >
                <Icon icon={Add01Icon} className="size-5" />
                Choisir des fichiers
            </SplitButton>
        </div>
    );
}

export function AddButton() {
    return (
        <SplitButton
            label="Ajouter des fichiers"
            className="h-10 shrink-0 rounded-xl bg-muted text-sm font-semibold text-primary pointer-coarse:h-11"
        >
            <Icon icon={Add01Icon} className="size-4.5" />
            <span className="max-[380px]:hidden">Ajouter</span>
        </SplitButton>
    );
}

function SplitButton({
    label,
    className,
    children,
}: {
    label: string;
    className: string;
    children: ReactNode;
}) {
    const { actions } = use(PickerContext)!;

    return (
        <ButtonGroup.Root aria-label="Ajouter au transfert" className={className}>
            <Button
                type="button"
                variant="ghost"
                aria-label={label}
                className="h-full flex-1 gap-1.5 rounded-[inherit] border-0 px-3 text-[length:inherit] font-semibold hover:bg-current/5 hover:text-inherit focus-visible:ring-current focus-visible:ring-inset active:not-aria-[haspopup]:translate-y-0"
                onClick={actions.openFiles}
            >
                {children}
            </Button>
            {'webkitdirectory' in HTMLInputElement.prototype && (
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger
                        aria-label="Options d’ajout"
                        render={
                            <Button
                                type="button"
                                variant="ghost"
                                className="relative h-full w-1/10 min-w-9 rounded-[inherit] border-0 p-0 hover:bg-current/10 hover:text-inherit focus-visible:ring-current focus-visible:ring-inset aria-expanded:bg-current/10 aria-expanded:text-inherit pointer-coarse:min-w-11"
                            />
                        }
                    >
                        <ButtonGroup.Separator className="absolute inset-y-0 left-0 opacity-30" />
                        <Icon
                            icon={ArrowDown01Icon}
                            className="size-5 group-aria-expanded/button:rotate-180 motion-safe:transition-transform"
                        />
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Content align="end">
                        <DropdownMenu.Item onClick={actions.openFiles}>
                            <Icon icon={FileAddIcon} />
                            Ajouter des fichiers
                        </DropdownMenu.Item>
                        <DropdownMenu.Item onClick={actions.openFolder}>
                            <Icon icon={FolderAddIcon} />
                            Ajouter un dossier
                        </DropdownMenu.Item>
                    </DropdownMenu.Content>
                </DropdownMenu.Root>
            )}
        </ButtonGroup.Root>
    );
}

export function DropHint({ children }: { children: ReactNode }) {
    const { state } = use(PickerContext)!;

    return state.dragging ? 'Relâchez pour ajouter' : children;
}

const PickerContext = createContext<{
    state: { dragging: boolean };
    actions: { openFiles: () => void; openFolder: () => void };
} | null>(null);
