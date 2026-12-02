import { Volume2 } from 'lucide-react';

import { MimiBubble, MimiMascot } from '@/components/mimi';
import { lang } from '@/lang';

/**
 * Khung điện thoại minh họa màn chơi "Nghe và chạm" ở hero A1. Chỉ là hình tĩnh (không phải màn chơi thật):
 * ẩn khỏi trình đọc màn hình bằng `role="img"` + nhãn, các phần con là trang trí.
 */
export default function PhoneMock() {
    const t = lang.landing.hero.phone;

    return (
        <div role="img" aria-label={t.label} className="relative mx-auto w-[260px] sm:w-[290px]">
            <div className="rounded-[44px] border-4 border-mimi-text bg-mimi-play-bg p-3 shadow-mimi-pop">
                <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-mimi-text/80" />
                <div aria-hidden="true" className="flex flex-col gap-3 px-1 pb-2">
                    <p className="text-mimi-teal-ink text-center text-base font-extrabold">{t.title}</p>
                    <div className="rounded-mimi-card border-mimi-pink-border shadow-mimi-card flex items-center justify-center gap-3 border-2 bg-white py-3">
                        <span className="bg-mimi-pink text-mimi-ink shadow-mimi-btn-pink flex size-11 items-center justify-center rounded-full">
                            <Volume2 className="size-5" />
                        </span>
                        <span className="text-mimi-text text-4xl font-extrabold">{t.prompt}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {t.options.map((option, index) => {
                            const correct = index === 1; // ô "mèo" đúng với từ Cat
                            return (
                                <div
                                    key={option.name}
                                    className={
                                        correct
                                            ? 'rounded-mimi-tile border-mimi-teal bg-mimi-teal-50 shadow-mimi-tile-correct flex aspect-square items-center justify-center border-4 text-5xl'
                                            : 'rounded-mimi-tile border-mimi-pink-border shadow-mimi-tile flex aspect-square items-center justify-center border-4 bg-white text-5xl'
                                    }
                                >
                                    {option.emoji}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
            <div aria-hidden="true" className="absolute -right-4 -bottom-16 flex items-end gap-1 sm:-right-10">
                <MimiBubble tone="correct" className="mb-6 px-3 py-1 text-sm">
                    {t.mimi}
                </MimiBubble>
                <MimiMascot mood="cheer" size={110} label="" />
            </div>
        </div>
    );
}
