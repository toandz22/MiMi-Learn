import { type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Nội dung trang của cô: rộng tối đa 1280px (docs/screens/b-tong-quan-va-lop.md), có đệm hai bên cho điện thoại. */
export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={cn('mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8', className)}>{children}</div>;
}

/** Tiêu đề trang + mô tả + vùng nút bên phải (xuống dòng trên điện thoại). */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
    return (
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
                <h1 className="text-mimi-text text-3xl leading-tight font-extrabold text-balance">{title}</h1>
                {description && <p className="text-mimi-text-muted mt-2 text-lg">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-3 sm:shrink-0">{actions}</div>}
        </header>
    );
}
