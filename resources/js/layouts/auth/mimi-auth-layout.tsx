import { Link, usePage } from '@inertiajs/react';
import { type ReactNode } from 'react';

import { MimiMascot } from '@/components/mimi';
import { lang } from '@/lang';
import { type SharedData } from '@/types';

export type AuthPanel = 'signIn' | 'signUp';

type MimiAuthLayoutProps = {
    title: string;
    description?: string;
    /** Chọn lời ở nửa trái: A2 (signIn) hay A3 (signUp). */
    panel?: AuthPanel;
    children: ReactNode;
};

const illustrations = [
    { emoji: '🐱', key: 'cat' },
    { emoji: '🐶', key: 'dog' },
    { emoji: '🍎', key: 'apple' },
    { emoji: '🐟', key: 'fish' },
] as const;

/**
 * Khung chung của các màn vào hệ thống (A2, A3, A4, đặt lại mật khẩu, xác nhận email).
 * Laptop (≥1024px): hai nửa, trái nền xanh ngọc nhạt có lời giới thiệu và 4 ô hình, phải là form.
 * Điện thoại (390px): nửa trái thu thành dải logo ở trên, form chiếm cả chiều rộng.
 */
export default function MimiAuthLayout({ title, description, panel = 'signIn', children }: MimiAuthLayoutProps) {
    const { name } = usePage<SharedData>().props;
    const text = lang.auth.panel;
    const panelText = text[panel];

    return (
        <div className="bg-mimi-page text-mimi-text min-h-dvh lg:grid lg:grid-cols-2">
            <aside className="bg-mimi-teal-50 flex flex-col px-5 py-3 lg:min-h-dvh lg:justify-between lg:px-14 lg:py-12">
                <Link
                    href={route('home')}
                    aria-label={text.logoLabel}
                    className="mimi-focus rounded-mimi-pill flex w-fit items-center gap-2 lg:gap-3"
                >
                    <MimiMascot size={44} animated={false} label="" />
                    <span className="text-2xl font-extrabold lg:text-3xl">{name}</span>
                </Link>

                <div className="hidden lg:block">
                    <h2 className="max-w-md text-4xl leading-tight font-extrabold text-balance">{panelText.title}</h2>
                    <p className="text-mimi-text-muted mt-4 max-w-md text-lg">{panelText.text}</p>

                    <div aria-hidden="true" className="mt-10 grid max-w-[300px] grid-cols-2 gap-4">
                        {illustrations.map(({ emoji, key }) => (
                            <div
                                key={key}
                                role="img"
                                aria-label={text.illustrations[key]}
                                className="rounded-mimi-tile border-mimi-pink-border shadow-mimi-tile flex aspect-square items-center justify-center border-4 bg-white text-6xl"
                            >
                                {emoji}
                            </div>
                        ))}
                    </div>
                </div>

                <p className="text-mimi-teal-ink hidden text-base font-bold lg:block">{text.free}</p>
            </aside>

            <main className="flex justify-center px-5 py-8 lg:items-center lg:px-14 lg:py-12">
                <div className="w-full max-w-[440px]">
                    <h1 className="text-3xl leading-tight font-extrabold text-balance">{title}</h1>
                    {description && <p className="text-mimi-text-muted mt-2 text-lg">{description}</p>}
                    <div className="mt-8">{children}</div>
                </div>
            </main>
        </div>
    );
}
