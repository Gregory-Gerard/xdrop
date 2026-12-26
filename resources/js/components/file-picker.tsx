import { Add01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { cn } from 'cn';
import {
    createContext,
    use,
    useEffect,
    useEffectEvent,
    useRef,
    useState,
    type ReactNode,
} from 'react';

import { Folder } from '@/components/folder';
import { useLandscape } from '@/components/landscape';
import { Button, buttonVariants } from '@/components/ui/button';

type PickerProps = {
    onFiles: (files: File[]) => void;
    disabled: boolean;
    children: ReactNode;
};

export function Root({ onFiles, children, disabled }: PickerProps) {
    const input = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const landscape = useLandscape();

    const canPick = useEffectEvent(
        () => !disabled && !document.querySelector('[role="dialog"][data-open]'),
    );

    const addFiles = useEffectEvent((event: Event, files?: FileList) => {
        if (!files?.length) return;

        event.preventDefault();
        if (!canPick()) return;

        if (event.type === 'drop') landscape.drop();
        onFiles(Array.from(files));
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
                addFiles(event, event.dataTransfer?.files);
            },
            { signal },
        );

        window.addEventListener('paste', (event) => addFiles(event, event.clipboardData?.files), {
            signal,
        });

        return () => controller.abort();
    }, []);

    return (
        <PickerContext value={{ open: () => input.current?.click(), dragging }}>
            <input
                ref={input}
                hidden
                type="file"
                multiple
                onChange={(event) => {
                    const files = event.currentTarget.files;

                    if (!files?.length) return;

                    landscape.drop();
                    onFiles(Array.from(files));
                    event.currentTarget.value = '';
                }}
            />
            <div data-dragging={dragging || undefined}>{children}</div>
        </PickerContext>
    );
}

export function DropZone({ maxFiles }: { maxFiles: number }) {
    return (
        <Trigger
            className="group/picker h-auto w-full flex-col gap-0 p-0 pt-11 text-foreground hover:bg-transparent md:pt-14"
            label="Choisir des fichiers"
        >
            <Folder />
            <strong className="font-heading text-2xl leading-tight font-bold tracking-tighter md:text-3xl">
                <DropHint>Déposez vos fichiers</DropHint>
            </strong>
            <span className="mt-2 mb-7 text-sm tracking-tight text-muted-foreground">
                Jusqu’à {maxFiles} fichiers · Disponibles 1 h
            </span>
            <span
                className={cn(
                    buttonVariants({ size: 'xl' }),
                    'group-hover/picker:shadow-lg group-hover/picker:shadow-primary/20 motion-safe:group-hover/picker:-translate-y-0.5',
                )}
            >
                <Icon icon={Add01Icon} className="size-5" />
                Choisir des fichiers
            </span>
        </Trigger>
    );
}

export function Trigger({
    children,
    className,
    label,
}: {
    children: ReactNode;
    className: string;
    label: string;
}) {
    const { open } = use(PickerContext)!;

    return (
        <Button
            variant="ghost"
            size="lg"
            type="button"
            className={className}
            aria-label={label}
            onClick={open}
        >
            {children}
        </Button>
    );
}

export function DropHint({ children }: { children: ReactNode }) {
    const { dragging } = use(PickerContext)!;

    return dragging ? 'Relâchez pour ajouter' : children;
}

const PickerContext = createContext<{ open: () => void; dragging: boolean } | null>(null);
