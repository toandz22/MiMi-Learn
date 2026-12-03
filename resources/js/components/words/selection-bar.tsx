import { Link } from '@inertiajs/react';

import { Button, Card } from '@/components/mimi';
import { useWordSelection } from '@/hooks/use-word-selection';
import { fmt, lang } from '@/lang';

const t = lang.words.selection;
/** Số từ liệt kê tên trên thanh; còn lại gom thành "và n từ nữa". */
const SHOWN = 6;

type Props = {
    /**
     * Địa chỉ bước soạn bài. Mặc định là D1 `/activities/new` (P1.08); D1 đọc các từ đã chọn từ kho chọn từ.
     */
    composeHref?: string;
    /**
     * Có thì nút chính là nút hành động này (bước chọn từ của trình tạo bài), thay vì liên kết `composeHref`.
     * Nút khóa khi chưa chọn từ nào; thanh vẫn hiện để cô thấy lý do.
     */
    action?: { label: string; onClick: () => void; busy?: boolean };
    /** Dòng nhắc dưới tóm tắt (ví dụ "Bài cần ít nhất 3 từ"). */
    note?: string;
};

/** Thanh dưới cùng ở C1/C2: "Đã chọn 3 từ: cat, dog, fish" + Soạn bài từ các từ đã chọn. Ẩn khi chưa chọn từ nào. */
export function SelectionBar({ composeHref, action, note }: Props) {
    const { selected, store } = useWordSelection();

    if (selected.length === 0 && !action) return null;

    const names = selected
        .slice(0, SHOWN)
        .map((word) => word.headword)
        .join(', ');
    const more = selected.length - SHOWN;
    const summary =
        selected.length === 0
            ? t.empty
            : fmt(t.summary, { count: String(selected.length), words: names }) + (more > 0 ? fmt(t.more, { more: String(more) }) : '');

    return (
        <div className="sticky bottom-3 z-20 mt-2" role="region" aria-label={t.barLabel}>
            <Card tone="pink" padding="none" className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <p className="text-mimi-text text-base font-extrabold break-words" aria-live="polite">
                        {summary}
                    </p>
                    {note && <p className="text-mimi-text-muted mt-1 text-sm font-bold">{note}</p>}
                </div>
                <div className="flex flex-wrap gap-3 sm:shrink-0">
                    <Button variant="outline" size="sm" disabled={selected.length === 0} onClick={() => store.clear()}>
                        {t.clear}
                    </Button>
                    {action ? (
                        <Button size="sm" disabled={selected.length === 0 || action.busy} onClick={action.onClick}>
                            {action.label}
                        </Button>
                    ) : (
                        <Button asChild size="sm">
                            <Link href={composeHref ?? route('activities.new')}>{t.compose}</Link>
                        </Button>
                    )}
                </div>
            </Card>
        </div>
    );
}
