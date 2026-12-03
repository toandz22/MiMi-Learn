import { Head, Link } from '@inertiajs/react';
import { useEffect } from 'react';

import { Badge, Button } from '@/components/mimi';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { SelectionBar } from '@/components/words/selection-bar';
import { type WordCardData, type WordFilterValues, type WordListMeta } from '@/components/words/types';
import { type WordFilterOptions } from '@/components/words/word-filters';
import { WordPicker } from '@/components/words/word-picker';
import { useImageProcessingPoll } from '@/hooks/use-image-processing-poll';
import { lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { rememberWordListUrl } from '@/lib/word-list-url';

type Props = {
    words: { data: WordCardData[]; meta: WordListMeta };
    filters: WordFilterValues;
    options: WordFilterOptions;
    defaultAccent: string;
};

const t = lang.words;

/** C1. Ngân hàng từ vựng: lọc, tìm, chọn nhiều từ để soạn bài. */
export default function WordsIndex({ words, filters, options, defaultAccent }: Props) {
    // Nhớ bộ lọc hiện tại để "Quay lại danh sách" ở C2 về đúng chỗ.
    useEffect(() => {
        rememberWordListUrl(window.location.pathname + window.location.search);
    }, [words, filters]);

    // Từ của cô có ảnh đang xử lý (queue): hỏi lại để hình hiện ngay khi xong.
    useImageProcessingPoll(
        words.data.some((word) => word.image_state === 'processing'),
        ['words'],
    );

    return (
        <AppLayout breadcrumbs={[{ title: t.title, href: route('words.index') }]}>
            <Head title={t.title} />
            <PageContainer>
                <PageHeader
                    title={t.title}
                    description={t.description}
                    actions={
                        <>
                            <Button asChild size="md">
                                <Link href={route('words.create')}>{t.addWord}</Link>
                            </Button>
                            {/* Nhập file ở Phase 2 (C8): chưa có thì ghi "Sắp có", không dẫn tới trang lỗi. */}
                            <Button variant="outline" size="md" disabled>
                                {t.importFile}
                                <Badge tone="pink">{t.comingSoon}</Badge>
                            </Button>
                        </>
                    }
                />

                <WordPicker indexUrl={route('words.index')} words={words} filters={filters} options={options} defaultAccent={defaultAccent} />

                <SelectionBar />
            </PageContainer>
        </AppLayout>
    );
}
