import { type ReactNode } from 'react';

/**
 * Khung bố cục chung của mọi màn chơi (F3, F4, F8): đầu màn, cột Mimi, nội dung.
 * Điện thoại một cột (Mimi trên, nội dung dưới); laptop hai cột (cột trái ~340px là Mimi, cột phải là nội dung).
 */
export function PlayFrame({ header, aside, notice, children }: { header: ReactNode; aside: ReactNode; notice?: ReactNode; children: ReactNode }) {
    return (
        <div className="bg-mimi-page text-mimi-text flex min-h-dvh flex-col">
            {header}
            <main className="mx-auto grid w-full max-w-[1100px] flex-1 content-start gap-4 px-4 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:grid-cols-[340px_1fr] lg:gap-10 lg:px-8 lg:py-8">
                <aside className="lg:pt-4">{aside}</aside>
                <div className="flex min-w-0 flex-col gap-4">
                    {notice}
                    {children}
                </div>
            </main>
        </div>
    );
}
