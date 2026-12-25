import { useRender } from '@base-ui/react/use-render';
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

import { Button } from '@/components/ui/button';
import type { useClipboard } from '@/hooks/use-clipboard';

type CopyButtonProps = {
    clipboard: ReturnType<typeof useClipboard>;
    text: string;
    copiedLabel: string;
    children: string;
    render?: useRender.RenderProp;
};

export function CopyButton({
    clipboard,
    text,
    copiedLabel,
    children,
    render = <Button size="xl" />,
}: CopyButtonProps) {
    const copied = clipboard.copied === text;

    return useRender({
        render,
        props: {
            'aria-live': 'polite',
            onClick: () => clipboard.copy(text),
            children: (
                <>
                    <Icon icon={copied ? Tick02Icon : Copy01Icon} />
                    {copied ? copiedLabel : children}
                </>
            ),
        },
    });
}
