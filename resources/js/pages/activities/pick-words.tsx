import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { Button, Card } from '@/components/mimi';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { SelectionBar } from '@/components/words/selection-bar';
import { type WordCardData, type WordFilterValues, type WordListMeta } from '@/components/words/types';
import { type WordFilterOptions } from '@/components/words/word-filters';
import { WordPicker } from '@/components/words/word-picker';
import { useImageProcessingPoll } from '@/hooks/use-image-processing-poll';
import { useWordSelection } from '@/hooks/use-word-selection';
import { fmt, lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';

type Props = {
    words: { data: WordCardData[]; meta: WordListMeta };
    filters: WordFilterValues;
    options: WordFilterOptions;
    defaultAccent: string;
    /** Có thì đang đổi bộ từ của bài này (từ của bài được chọn sẵn); không có thì tạo bài mới. */
    activity: { id: number; title: string; words: { id: number; headword: string }[] } | null;
    errors: Record<string, string>;
};

const t = lang.activities.pick;
/** Số từ tối thiểu để xuất bản (khớp App\Support\Activities\ActivityChecklist::MIN_WORDS_TO_PUBLISH). */
const MIN_WORDS_TO_PUBLISH = 3;

/**
 * Bước "1. Nội dung" của trình tạo bài: chọn từ từ ngân hàng bằng chính bộ chọn từ của C1 (P1.04).
 * Từ đã chọn ở C1 vẫn còn ở đây (cùng kho chọn từ của phiên). "Tiếp tục" tạo bài nháp rồi sang D6.
 */
export default function ActivityPickWords({ words, filters, options, defaultAccent, activity, errors }: Props) {
    const { selected, store } = useWordSelection();
    const [busy, setBusy] = useState(false);

    // Mở lại bước này cho bài có sẵn: chọn sẵn các từ của bài, đúng thứ tự cô đã sắp (một lần khi vào trang).
    useEffect(() => {
        if (!activity) return;
        store.clear();
        activity.words.forEach((word) => store.toggle(word));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activity?.id]);

    useImageProcessingPoll(
        words.data.some((word) => word.image_state === 'processing'),
        ['words'],
    );

    function submit() {
        if (selected.length === 0 || busy) return;
        setBusy(true);
        const data = { word_ids: store.ids() };
        const options = {
            preserveScroll: true,
            onSuccess: () => store.clear(),
            onFinish: () => setBusy(false),
        };

        if (activity) router.put(route('activities.words.update', activity.id), data, options);
        else router.post(route('activities.store'), data, options);
    }

    const message = errors.word_ids ?? errors['word_ids.0'];

    return (
        <AppLayout
            breadcrumbs={[
                { title: lang.activities.title, href: route('activities.index') },
                { title: t.title, href: '#' },
            ]}
        >
            <Head title={t.title} />
            <PageContainer>
                {/* Canvas C1 (ngân hàng từ) không có thanh bước, nên bước này giữ khung có thanh bên. Đổi bộ từ của bài có sẵn thì có đường quay lại D6. */}
                <PageHeader
                    title={t.title}
                    description={activity ? fmt(t.editing, { title: activity.title }) : t.description}
                    actions={
                        activity ? (
                            <Button asChild variant="outline" size="sm">
                                <Link href={route('activities.games', activity.id)}>{t.back}</Link>
                            </Button>
                        ) : undefined
                    }
                />

                {message && (
                    <Card tone="pink" role="alert" className="text-mimi-wrong-ink text-base font-bold">
                        {message}
                    </Card>
                )}

                <WordPicker
                    indexUrl={route('activities.pick-words')}
                    words={words}
                    filters={filters}
                    options={options}
                    defaultAccent={defaultAccent}
                />

                <SelectionBar
                    note={
                        selected.length > 0 && selected.length < MIN_WORDS_TO_PUBLISH
                            ? fmt(t.minHint, { min: String(MIN_WORDS_TO_PUBLISH) })
                            : undefined
                    }
                    action={{ label: busy ? t.saving : activity ? t.save : t.continue, onClick: submit, busy }}
                />
            </PageContainer>
        </AppLayout>
    );
}
