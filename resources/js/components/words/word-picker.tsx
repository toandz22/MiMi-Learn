import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { Button, Card, MimiMascot } from '@/components/mimi';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { useWordSelection } from '@/hooks/use-word-selection';
import { fmt, lang } from '@/lang';
import { isAccent, type Accent } from '@/lib/speech';

import { type WordCardData, type WordFilterValues, type WordListMeta } from './types';
import { useWordSpeech } from './use-word-speech';
import { WordCard } from './word-card';
import { EMPTY_FILTERS, visitWithFilters, WordFilters, type WordFilterOptions } from './word-filters';

export type WordPickerProps = {
    /** Địa chỉ trang chứa bộ chọn (C1 `/words`; bước chọn từ ở D1 truyền địa chỉ của nó). */
    indexUrl: string;
    words: { data: WordCardData[]; meta: WordListMeta };
    filters: WordFilterValues;
    options: WordFilterOptions;
    defaultAccent: string;
};

const t = lang.words;

/**
 * Bộ chọn từ dùng lại được (C1 và bước chọn từ ở D1, P1.08): bộ lọc, lưới thẻ từ, phân trang,
 * chọn nhiều từ (kho `useWordSelection`, giữ trong phiên soạn bài) và nghe thử bằng speechSynthesis.
 * Máy chủ cung cấp dữ liệu qua `App\Actions\Words\ListWords` + `WordPresenter::card`.
 */
export function WordPicker({ indexUrl, words, filters, options, defaultAccent }: WordPickerProps) {
    const [accent, setAccent] = useState<Accent>(isAccent(defaultAccent) ? defaultAccent : 'en-GB');
    const { selected, store } = useWordSelection();
    const { listen, notice, status } = useWordSpeech(accent);
    const selectedIds = new Set(selected.map((word) => word.id));
    const { current_page: page, last_page: lastPage, total } = words.meta;
    const hasFilter = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS);

    return (
        <div className="flex flex-col gap-5">
            <Card className="flex flex-col gap-4">
                <WordFilters indexUrl={indexUrl} filters={filters} options={options} accent={accent} onAccentChange={setAccent} />
                <SpeechNotice message={notice} />
            </Card>

            {words.data.length === 0 ? (
                <Card className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 py-10 text-center">
                    <MimiMascot mood="idle" size={120} />
                    <p className="text-mimi-text text-xl font-extrabold">{hasFilter ? t.results.emptyTitle : t.results.bankEmptyTitle}</p>
                    <p className="text-mimi-text-muted text-base">{hasFilter ? t.results.emptyText : t.results.bankEmptyText}</p>
                    {hasFilter && (
                        <Button variant="outline" onClick={() => visitWithFilters(indexUrl, EMPTY_FILTERS)}>
                            {t.filters.clear}
                        </Button>
                    )}
                </Card>
            ) : (
                <>
                    <p className="text-mimi-text-muted text-base font-bold" role="status">
                        {fmt(t.results.total, { total: String(total) })}
                    </p>
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
                        {words.data.map((word) => (
                            <li key={word.id}>
                                <WordCard
                                    word={word}
                                    selected={selectedIds.has(word.id)}
                                    accent={accent}
                                    listenDisabled={status === 'unsupported'}
                                    onToggle={(item) => store.toggle({ id: item.id, headword: item.headword })}
                                    onListen={(item) => void listen(item)}
                                />
                            </li>
                        ))}
                    </ul>

                    {lastPage > 1 && (
                        <nav aria-label={t.results.paginationLabel} className="flex flex-wrap items-center justify-center gap-3">
                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => visitWithFilters(indexUrl, filters, page - 1)}>
                                <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={3} />
                                {t.results.prev}
                            </Button>
                            <span className="text-mimi-text text-base font-extrabold">
                                {fmt(t.results.pageOf, { page: String(page), last: String(lastPage) })}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= lastPage}
                                onClick={() => visitWithFilters(indexUrl, filters, page + 1)}
                            >
                                {t.results.next}
                                <ChevronRight aria-hidden="true" className="size-5" strokeWidth={3} />
                            </Button>
                        </nav>
                    )}
                </>
            )}
        </div>
    );
}
