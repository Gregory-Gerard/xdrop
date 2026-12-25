import { useRender } from '@base-ui/react/use-render';
import { cn } from 'cn';
import * as React from 'react';

function Card({
    className,
    size = 'default',
    render,
    ...props
}: useRender.ComponentProps<'div'> & { size?: 'default' | 'sm' }) {
    return useRender({
        defaultTagName: 'div',
        render,
        props: {
            ...props,
            'data-slot': 'card',
            'data-size': size,
            className: cn(
                'group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-lg bg-card py-(--card-spacing) text-xs/relaxed text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(5)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] *:[img:first-child]:rounded-t-lg *:[img:last-child]:rounded-b-lg',
                className,
            ),
        },
    });
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-header"
            className={cn(
                'group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-lg px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)',
                className,
            )}
            {...props}
        />
    );
}

function CardTitle({ className, children, ...props }: React.ComponentProps<'h2'>) {
    return (
        <h2
            data-slot="card-title"
            className={cn(
                'font-heading text-2xl leading-tight font-bold tracking-tighter md:text-3xl',
                className,
            )}
            {...props}
        >
            {children}
        </h2>
    );
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-description"
            className={cn('text-xs/relaxed text-muted-foreground', className)}
            {...props}
        />
    );
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-action"
            className={cn(
                'col-start-2 row-span-2 row-start-1 self-start justify-self-end',
                className,
            )}
            {...props}
        />
    );
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div data-slot="card-content" className={cn('px-(--card-spacing)', className)} {...props} />
    );
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-footer"
            className={cn(
                'flex items-center rounded-b-lg px-(--card-spacing) [.border-t]:pt-(--card-spacing)',
                className,
            )}
            {...props}
        />
    );
}

export {
    Card as Root,
    CardHeader as Header,
    CardFooter as Footer,
    CardTitle as Title,
    CardAction as Action,
    CardDescription as Description,
    CardContent as Content,
};
