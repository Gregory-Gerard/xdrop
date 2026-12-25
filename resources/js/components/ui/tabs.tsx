import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

function Tabs({ className, orientation = 'horizontal', ...props }: TabsPrimitive.Root.Props) {
    return (
        <TabsPrimitive.Root
            data-slot="tabs"
            orientation={orientation}
            className={cn('group/tabs flex gap-2 data-horizontal:flex-col', className)}
            {...props}
        />
    );
}

function TabsList({
    className,
    variant = 'default',
    ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
    return (
        <TabsPrimitive.List
            data-slot="tabs-list"
            data-variant={variant}
            className={cn(tabsListVariants({ variant }), className)}
            {...props}
        />
    );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
    return (
        <TabsPrimitive.Tab
            data-slot="tabs-trigger"
            className={cn(
                "relative z-1 inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-transparent px-1.5 py-0.5 text-sm font-semibold tracking-tight whitespace-nowrap text-muted-foreground group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start group-data-vertical/tabs:py-[calc(--spacing(1.25))] hover:text-primary focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 aria-disabled:pointer-events-none aria-disabled:opacity-50 motion-safe:transition-colors dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
                'group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent',
                'data-active:text-primary dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground',
                'after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100',
                className,
            )}
            {...props}
        />
    );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
    return (
        <TabsPrimitive.Panel
            data-slot="tabs-content"
            className={cn(
                'flex-1 text-sm outline-none data-ending-style:hidden motion-safe:animate-in motion-safe:duration-350 motion-safe:fade-in motion-safe:slide-in-from-bottom-2',
                className,
            )}
            {...props}
        />
    );
}

function TabsIndicator({ className, ...props }: TabsPrimitive.Indicator.Props) {
    return (
        <TabsPrimitive.Indicator
            data-slot="tabs-indicator"
            className={cn(
                'absolute inset-y-1.5 left-0 w-(--active-tab-width) translate-x-(--active-tab-left) rounded-2xl bg-white shadow-sm shadow-slate-900/10 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out',
                className,
            )}
            {...props}
        />
    );
}

const tabsListVariants = cva(
    'group/tabs-list relative inline-flex w-fit items-center justify-center rounded-3xl p-1.5 text-muted-foreground group-data-horizontal/tabs:h-14 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none',
    {
        variants: {
            variant: {
                default: 'bg-muted',
                line: 'gap-1 bg-transparent',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
);

export {
    Tabs as Root,
    TabsList as List,
    TabsTrigger as Trigger,
    TabsContent as Content,
    TabsIndicator as Indicator,
    tabsListVariants,
};
