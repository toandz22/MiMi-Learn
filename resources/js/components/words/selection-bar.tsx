import { Link } from '@inertiajs/react';

import { Button, Card } from '@/components/mimi';
import { useWordSelection } from '@/hooks/use-word-selection';
import { fmt, lang } from '@/lang';

const t = lang.words.selection;
/** Số từ liệt kê tên trên thanh; còn lại gom thành "và n từ nữa". */
const SHOWN = 6;

type Props = {
    /**
     * Địa chỉ bước soạn bài. Mặc định là trang "Bài của tôi" (đang là trang Sắp có);
     * P1.08 trỏ về D1 `/activities/new` và đọc các từ đã chọn từ kho chọn từ.
     */
    composeHref?: string;
};

/** Thanh dưới cùng ở C1/C2: "Đã chọn 3 từ: cat, dog, fish" + Soạn bài từ các từ đã chọn. Ẩn khi chưa chọn từ nào. */
export function SelectionBar({ composeHref }: Props) {
    const { selected, store } = useWordSelection();

    if (selected.length === 0) return null;

    const names = selected
        .slice(0, SHOWN)
        .map((word) => word.headword)
        .join(', ');
    const more = selected.length - SHOWN;
    const summary = fmt(t.summary, { count: String(selected.length), words: names }) + (more > 0 ? fmt(t.more, { more: String(more) }) : '');

    return (
        <div className="sticky bottom-3 z-20 mt-2" role="region" aria-label={t.barLabel}>
            <Card tone="pink" padding="none" className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-mimi-text min-w-0 text-base font-extrabold break-words" aria-live="polite">
                    {summary}
                </p>
                <div className="flex flex-wrap gap-3 sm:shrink-0">
                    <Button variant="outline" size="sm" onClick={() => store.clear()}>
                        {t.clear}
                    </Button>
                    <Button asChild size="sm">
                        <Link href={composeHref ?? route('activities.index')}>{t.compose}</Link>
                    </Button>
                </div>
            </Card>
        </div>
    );
}
