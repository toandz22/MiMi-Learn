import * as TabsPrimitive from '@radix-ui/react-tabs';
import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** Tab dạng viên thuốc. Radix lo mũi tên trái/phải, Home/End và role tablist/tab/tabpanel. */
export function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
    return <TabsPrimitive.Root data-slot="mimi-tabs" className={cn('flex flex-col gap-4', className)} {...props} />;
}

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
    return (
        <TabsPrimitive.List
            className={cn(
                'rounded-mimi-pill border-mimi-pink-border bg-mimi-pink-50 inline-flex max-w-full gap-1 self-start overflow-x-auto border-2 p-1',
                className,
            )}
            {...props}
        />
    );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
    return (
        <TabsPrimitive.Trigger
            className={cn(
                'mimi-focus rounded-mimi-pill text-mimi-text-muted min-h-[44px] cursor-pointer px-5 text-[15px] font-extrabold whitespace-nowrap transition-colors',
                'hover:text-mimi-ink data-[state=active]:bg-mimi-pink data-[state=active]:text-mimi-ink data-[state=active]:shadow-mimi-btn-pink',
                className,
            )}
            {...props}
        />
    );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
    return <TabsPrimitive.Content className={cn('mimi-focus rounded-mimi-card', className)} {...props} />;
}
