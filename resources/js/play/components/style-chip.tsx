import { fmt, lang } from '@/lang';
import { visualStyle } from '@/lib/visual-styles';

/** Tên ngắn của style ở màn bé (canvas F3S). Style lạ thì hiện mã, không bao giờ trống. */
export function styleName(code: string): string {
    return lang.play.style.names[code] ?? code;
}

/**
 * Chip "Phong cách: <tên> · Đổi" ở F3 (canvas F3, F3L). Chỉ hiện khi cô cho bé tự chọn và bật từ 2 style trở lên
 * (cha quyết định bằng `PlayStyleInfo.canChoose`).
 */
export function StyleChip({ code, onClick }: { code: string; onClick: () => void }) {
    const text = lang.play.style;
    const meta = visualStyle(code);

    return (
        <button
            type="button"
            data-testid="style-chip"
            onClick={onClick}
            className="mimi-focus border-mimi-teal text-mimi-text shadow-mimi-link-chip flex min-h-[58px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-[20px] border-[3px] bg-white px-4 text-left text-[17px] font-extrabold transition-transform active:translate-y-1 active:shadow-none lg:min-h-[68px] lg:w-auto lg:self-start lg:px-[22px] lg:text-[21px]"
        >
            <span className="flex items-center gap-2.5">
                <span
                    aria-hidden="true"
                    className="size-[30px] flex-none rounded-[10px] border-[3px] lg:size-9"
                    style={{ background: meta.bg, borderColor: meta.btn }}
                />
                {fmt(text.chip, { name: styleName(code) })}
            </span>
            <span className="text-mimi-link flex-none">{text.change}</span>
        </button>
    );
}
