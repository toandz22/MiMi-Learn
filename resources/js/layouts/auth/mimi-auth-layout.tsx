import { Link, usePage } from '@inertiajs/react';
import { type ReactNode } from 'react';

import AuthBackdrop from '@/components/auth/auth-backdrop';
import AuthDecor from '@/components/auth/auth-decor';
import AuthPeek from '@/components/auth/auth-peek';
import { Card, MimiBubble, MimiMascot, type MimiBubbleTone, type MimiMood } from '@/components/mimi';
import { lang } from '@/lang';
import { type SharedData } from '@/types';

export type AuthPanel = 'signIn' | 'signUp';

type MimiAuthLayoutProps = {
    title: string;
    description?: string;
    /** Chọn lời ở nửa trái: A2 (signIn) hay A3 (signUp). */
    panel?: AuthPanel;
    /** Biểu cảm của Mimi: đổi theo trạng thái form (chờ, sẵn sàng, sai, đang gửi, đã gửi). */
    mood?: MimiMood;
    /** Lời Mimi nói trong bong bóng thoại (nửa trái, chỉ ở laptop). Mặc định theo `panel`. */
    bubble?: string;
    bubbleTone?: MimiBubbleTone;
    /** Mimi che mắt (đang nhập mật khẩu). */
    coverEyes?: boolean;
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
export default function MimiAuthLayout({
    title,
    description,
    panel = 'signIn',
    mood = 'idle',
    bubble,
    bubbleTone = 'default',
    coverEyes = false,
    children,
}: MimiAuthLayoutProps) {
    const { name } = usePage<SharedData>().props;
    const text = lang.auth.panel;
    const panelText = text[panel];
    const speech = bubble ?? (panel === 'signUp' ? lang.auth.mimi.greetSignUp : lang.auth.mimi.greetSignIn);

    return (
        <div className="bg-mimi-page text-mimi-text flex min-h-dvh flex-col lg:grid lg:grid-cols-2">
            <aside className="bg-mimi-teal-50 relative flex flex-col overflow-hidden px-5 py-3 lg:min-h-dvh lg:justify-between lg:px-14 lg:py-12">
                <AuthDecor />
                <Link
                    href={route('home')}
                    aria-label={text.logoLabel}
                    className="mimi-focus rounded-mimi-pill flex w-fit items-center gap-2 lg:gap-3"
                >
                    <MimiMascot size={44} animated={false} label="" />
                    <span className="text-2xl font-extrabold lg:text-3xl">{name}</span>
                </Link>

                <div className="relative hidden lg:block">
                    <h2 className="animate-mimi-rise max-w-md text-4xl leading-tight font-extrabold text-balance">{panelText.title}</h2>
                    <p className="text-mimi-text-muted animate-mimi-rise mt-4 max-w-md text-lg" style={{ animationDelay: '0.1s' }}>
                        {panelText.text}
                    </p>

                    <div className="mt-10 flex items-end gap-8">
                        <div aria-hidden="true" className="grid w-[300px] shrink-0 grid-cols-2 gap-4">
                            {illustrations.map(({ emoji, key }, i) => (
                                <div
                                    key={key}
                                    className="animate-mimi-enter-delayed transition-transform duration-200 hover:-translate-y-1.5 hover:rotate-3"
                                    style={{ animationDelay: `${0.2 + i * 0.12}s` }}
                                >
                                    <div
                                        role="img"
                                        aria-label={text.illustrations[key]}
                                        className="animate-mimi-float rounded-mimi-tile border-mimi-pink-border shadow-mimi-tile flex aspect-square items-center justify-center border-4 bg-white text-6xl"
                                        style={{ animationDelay: `${i * 0.7}s`, animationDuration: `${4.6 + i * 0.5}s` }}
                                    >
                                        {emoji}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Mimi và lời thoại: chỉ trang trí, lời đã có ở thông báo lỗi nên ẩn khỏi trình đọc màn hình. */}
                        <div aria-hidden="true" className="flex min-w-0 flex-col items-center gap-3">
                            <MimiBubble key={speech} tone={bubbleTone} className="max-w-[190px] text-center text-[15px]">
                                {speech}
                            </MimiBubble>
                            <MimiMascot mood={mood} coverEyes={coverEyes} size={150} label="" />
                        </div>
                    </div>
                </div>

                <p className="text-mimi-teal-ink relative hidden text-base font-bold lg:block">{text.free}</p>
            </aside>

            <main className="relative flex flex-1 justify-center overflow-hidden px-5 pt-6 pb-10 lg:items-center lg:px-14 lg:py-12">
                <AuthBackdrop />
                <div className="relative w-full max-w-[480px]">
                    <AuthPeek mood={mood} coverEyes={coverEyes} />
                    <Card padding="lg" className="relative z-10">
                        <h1 className="animate-mimi-rise text-3xl leading-tight font-extrabold text-balance">{title}</h1>
                        {description && (
                            <p className="text-mimi-text-muted animate-mimi-rise mt-2 text-lg" style={{ animationDelay: '0.08s' }}>
                                {description}
                            </p>
                        )}
                        <div className="animate-mimi-rise mt-7" style={{ animationDelay: '0.16s' }}>
                            {children}
                        </div>
                    </Card>
                </div>
            </main>
        </div>
    );
}
