import { ArrowUp02Icon, MusicNote01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { cn } from 'cn';
import type { ComponentProps } from 'react';

export function Folder() {
    return (
        <span
            aria-hidden
            className="relative mb-6.5 block h-22 w-30 -rotate-6 perspective-[520px] before:absolute before:inset-x-3 before:-bottom-2.5 before:h-4.5 before:rounded-full before:bg-blue-600/30 before:blur-md motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-spring max-md:[zoom:.9] md:mb-8.5 picking:-translate-y-0.5 picking:scale-107 picking:rotate-1"
        >
            <span className="absolute inset-x-0 top-1 bottom-0 rounded-2xl rounded-tl-md bg-linear-145 from-[#65b7fa] to-[#3088ee] to-65% shadow-paper before:absolute before:-top-2.25 before:left-0 before:h-4 before:w-13.5 before:origin-bottom-left before:skew-x-25 before:rounded-t-lg before:bg-[#65b7fa]" />
            <Paper className="left-2.5 -rotate-13 p-1.25 picking:-translate-x-4 picking:-translate-y-6 picking:-rotate-21">
                <span className="block h-11 rounded-sm bg-[radial-gradient(circle_at_75%_21%,#fff4bc_0_4px,transparent_5px),linear-gradient(150deg,transparent_51%,#42ab83_52%),linear-gradient(39deg,#67cbb3_47%,#96dcff_48%)]" />
            </Paper>
            <Paper className="-top-4.5 left-10 rotate-9 px-2 py-3.5 *:mb-1.5 *:block *:h-1 *:w-9.5 *:rounded-full *:bg-blue-100 *:first:w-6 *:first:bg-amber-300 picking:-translate-y-5 picking:rotate-3">
                <i />
                <i />
                <i />
            </Paper>
            <Paper className="right-1.25 flex rotate-19 justify-center bg-linear-140 from-[#ffc485] to-[#ff725e] pt-2.5 text-white picking:translate-x-3.5 picking:-translate-y-4 picking:rotate-24">
                <Icon icon={MusicNote01Icon} className="size-6" strokeWidth={2} />
            </Paper>
            <span className="absolute -inset-x-1 top-5 bottom-0 grid origin-bottom place-items-center rounded-t-lg rounded-b-2xl bg-linear-173 from-[#86cdff] via-[#50a7ff] via-45% to-[#2b80f4] to-95% text-white shadow-[inset_0_2px_2px_#fffd,inset_0_-3px_5px_#216be460,0_3px_5px_#0963ca24] motion-safe:transition-transform motion-safe:duration-450 picking:-rotate-x-29">
                <Icon icon={ArrowUp02Icon} className="size-7.5 drop-shadow-sm" strokeWidth={2.5} />
            </span>
        </span>
    );
}

function Paper({ className, ...props }: ComponentProps<'span'>) {
    return (
        <span
            className={cn(
                'absolute -top-1.5 h-17 w-14 rounded-lg bg-white shadow-paper motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-spring',
                className,
            )}
            {...props}
        />
    );
}
