import { cva } from 'class-variance-authority';
import { cn } from 'cn';
import { Children, useEffect, useRef, type ComponentProps, type ReactNode } from 'react';

import * as InputOTP from '@/components/ui/input-otp';

export type Attachment = { name: string; size: number | null };

export function Form({ className, ...props }: ComponentProps<'form'>) {
    return (
        <form
            data-panel=""
            className={cn(panelVariants({ variant: 'form' }), className)}
            {...props}
        />
    );
}

export function Status({ className, ...props }: ComponentProps<'section'>) {
    return (
        <section
            data-panel=""
            className={cn(panelVariants({ variant: 'status' }), className)}
            {...props}
        />
    );
}

export function Code({ children }: { children: ReactNode }) {
    const cells = Children.toArray(children);

    return (
        <InputOTP.Group className="w-full gap-1 sm:gap-1.5">
            {cells.slice(0, 3)}
            <span aria-hidden="true" className="text-2xl font-bold text-muted-foreground">
                -
            </span>
            {cells.slice(3)}
        </InputOTP.Group>
    );
}

export function Contents({
    files,
    message,
    children,
}: {
    files: Attachment[];
    message: string | null;
    children?: ReactNode;
}) {
    return (
        <div className="grid min-w-0 gap-3 text-left">
            {message && (
                <p className="max-h-36 overflow-auto rounded-2xl bg-muted px-4 py-3 text-sm wrap-anywhere whitespace-pre-wrap select-all">
                    {message}
                </p>
            )}
            {files.length > 0 && (
                <div className="min-w-0">
                    <p className="mb-1 text-sm font-semibold">
                        <Summary files={files} />
                    </p>
                    <List>
                        {children ?? files.map((file, index) => <Item key={index} file={file} />)}
                    </List>
                </div>
            )}
        </div>
    );
}

export function Summary({ files }: { files: Attachment[] }) {
    const total = files.reduce((sum, file) => sum + (file.size ?? 0), 0);

    return (
        <>
            {files.length} {files.length === 1 ? 'fichier' : 'fichiers'}
            {files.every((file) => file.size !== null) && ' · ' + formatSize(total)}
        </>
    );
}

export function List({ children }: { children: ReactNode }) {
    const list = useRef<HTMLUListElement>(null);
    const count = Children.count(children);
    const previousCount = useRef(count);

    useEffect(() => {
        if (count > previousCount.current && list.current) {
            list.current.scrollTop = list.current.scrollHeight;
        }

        previousCount.current = count;
    }, [count]);

    return (
        <ul
            ref={list}
            aria-label="Fichiers"
            className="max-h-44 divide-y overflow-y-auto overscroll-contain text-left [@media(max-height:700px)]:max-h-29"
        >
            {children}
        </ul>
    );
}

export function Item({ file, children }: { file: Attachment; children?: ReactNode }) {
    const extension = file.name.match(/\.([a-z0-9]{1,5})$/i)?.[1].toUpperCase() ?? 'FIC';

    return (
        <li className="flex items-center gap-3 py-2">
            {file instanceof File && file.type.startsWith('image/') ? (
                <Preview file={file} />
            ) : (
                <span className={fileIconVariants({ type: fileType(extension) })}>{extension}</span>
            )}
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold tracking-tight" title={file.name}>
                    {file.name}
                </p>
                {file.size !== null && (
                    <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
                )}
            </div>
            {children}
        </li>
    );
}

function Preview({ file }: { file: File }) {
    const image = useRef<HTMLImageElement>(null);

    useEffect(() => {
        const url = URL.createObjectURL(file);
        image.current!.src = url;

        return () => URL.revokeObjectURL(url);
    }, [file]);

    return <img ref={image} alt="" className="size-10 shrink-0 rounded-xl object-cover" />;
}

function fileType(extension: string) {
    if (extension === 'PDF') return 'pdf';
    if (extension === 'CSV' || extension.startsWith('XLS')) return 'sheet';
    if (['ZIP', 'MP3', 'MP4'].includes(extension)) return 'media';

    return 'other';
}

function formatSize(bytes: number) {
    const unit = bytes >= 1e9 ? 3 : bytes >= 1e6 ? 2 : bytes >= 1e3 ? 1 : 0;

    return (
        (bytes / 1000 ** unit).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) +
        ' ' +
        ['o', 'Ko', 'Mo', 'Go'][unit]
    );
}

const panelVariants = cva(
    'flex flex-col justify-center gap-3.5 px-1.5 text-center motion-safe:animate-in motion-safe:duration-350 motion-safe:fade-in motion-safe:slide-in-from-bottom-2 md:gap-4 md:px-2',
    {
        variants: {
            variant: {
                form: 'pt-3',
                status: 'min-h-104 pt-2',
            },
        },
    },
);

const fileIconVariants = cva(
    'grid size-10 shrink-0 place-items-center rounded-xl text-[10px] font-extrabold',
    {
        variants: {
            type: {
                pdf: 'bg-red-100 text-red-700',
                sheet: 'bg-emerald-100 text-emerald-800',
                media: 'bg-violet-100 text-violet-700',
                other: 'bg-blue-100 text-blue-700',
            },
        },
    },
);
