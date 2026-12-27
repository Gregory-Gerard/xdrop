import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { Separator } from '@/components/ui/separator';

function ButtonGroup({ className, ...props }: ComponentProps<'fieldset'>) {
    return (
        <fieldset
            data-slot="button-group"
            className={cn(
                'flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10',
                '*:data-slot:rounded-r-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-[inherit]! [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]~[data-slot]]:border-l-0',
                className,
            )}
            {...props}
        />
    );
}

function ButtonGroupSeparator({
    className,
    orientation = 'vertical',
    ...props
}: ComponentProps<typeof Separator>) {
    return (
        <Separator
            data-slot="button-group-separator"
            orientation={orientation}
            className={cn(
                'self-stretch bg-current data-vertical:my-2.5 data-vertical:h-auto',
                className,
            )}
            {...props}
        />
    );
}

export { ButtonGroup as Root, ButtonGroupSeparator as Separator };
