import { router } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';

import { Button, Input, Select, type SelectOption } from '@/components/mimi';
import { ageBandOptions } from '@/components/teacher/age-band';
import { lang } from '@/lang';
import { ACCENTS, isAccent, type Accent } from '@/lib/speech';

import { type FilterOption, type WordFilterValues } from './types';

const t = lang.words.filters;

export type WordFilterOptions = { topics: FilterOption[]; units: FilterOption[]; ages: string[] };

type Props = {
    /** Địa chỉ trang danh sách; bộ lọc đi qua query string để chia sẻ và tải lại được. */
    indexUrl: string;
    filters: WordFilterValues;
    options: WordFilterOptions;
    accent: Accent;
    onAccentChange: (accent: Accent) => void;
};

const SEARCH_DELAY_MS = 350;

export const EMPTY_FILTERS: WordFilterValues = { q: '', topic: '', age: '', unit: '', source: 'all' };

/** Gửi bộ lọc lên máy chủ; bỏ giá trị rỗng/mặc định khỏi địa chỉ. Về trang 1 khi đổi lọc. */
export function visitWithFilters(indexUrl: string, filters: WordFilterValues, page?: number) {
    const query: Record<string, string | number> = {};
    if (filters.q.trim() !== '') query.q = filters.q.trim();
    if (filters.topic !== '') query.topic = filters.topic;
    if (filters.age !== '') query.age = filters.age;
    if (filters.unit !== '') query.unit = filters.unit;
    if (filters.source !== 'all') query.source = filters.source;
    if (page && page > 1) query.page = page;

    router.get(indexUrl, query, {
        preserveState: true,
        // Đổi lọc giữ vị trí cuộn; sang trang khác thì cuộn lên đầu (Inertia mặc định).
        preserveScroll: page === undefined,
        replace: true,
        only: ['words', 'filters'],
    });
}

/**
 * Bộ lọc C1: Chủ đề, Nhóm tuổi, Unit, Nguồn từ, ô Tìm từ, Giọng đọc. Mọi ô chọn là <select> thật, đủ lựa chọn.
 * Ô tìm gửi sau khi cô ngừng gõ một lúc, hoặc ngay khi bấm Enter.
 */
export function WordFilters({ indexUrl, filters, options, accent, onAccentChange }: Props) {
    const id = useId();
    const [q, setQ] = useState(filters.q);
    const sentQuery = useRef(filters.q);

    // Máy chủ trả về từ khóa khác với điều đang gõ (vd. bấm Xóa bộ lọc) thì theo máy chủ.
    useEffect(() => {
        if (filters.q !== sentQuery.current) {
            sentQuery.current = filters.q;
            setQ(filters.q);
        }
    }, [filters.q]);

    useEffect(() => {
        if (q.trim() === filters.q.trim()) return;
        const timer = setTimeout(() => {
            sentQuery.current = q;
            visitWithFilters(indexUrl, { ...filters, q });
        }, SEARCH_DELAY_MS);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy lại khi cô gõ; bộ lọc khác đổi thì gửi thẳng ở onChange.
    }, [q]);

    const change = (patch: Partial<WordFilterValues>) => visitWithFilters(indexUrl, { ...filters, q, ...patch });

    const active = filters.q !== '' || filters.topic !== '' || filters.age !== '' || filters.unit !== '' || filters.source !== 'all';
    const sourceOptions: SelectOption[] = (['all', 'shared', 'mine'] as const).map((value) => ({ value, label: t.sources[value] }));
    const voiceOptions: SelectOption[] = ACCENTS.map((value) => ({ value, label: lang.speech.accents[value] }));

    return (
        <form
            role="search"
            aria-label={t.label}
            className="flex flex-col gap-4"
            onSubmit={(event) => {
                event.preventDefault();
                sentQuery.current = q;
                visitWithFilters(indexUrl, { ...filters, q });
            }}
        >
            <Input
                id={`${id}-q`}
                type="search"
                label={t.search}
                placeholder={t.searchPlaceholder}
                value={q}
                maxLength={100}
                autoComplete="off"
                enterKeyHint="search"
                onChange={(event) => setQ(event.target.value)}
            />

            <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 lg:grid-cols-3 xl:grid-cols-5">
                <Select
                    id={`${id}-topic`}
                    label={t.topic}
                    placeholder={t.all}
                    options={options.topics}
                    value={filters.topic}
                    onChange={(event) => change({ topic: event.target.value })}
                />
                <Select
                    id={`${id}-age`}
                    label={t.age}
                    placeholder={t.all}
                    options={ageBandOptions(options.ages)}
                    value={filters.age}
                    onChange={(event) => change({ age: event.target.value })}
                />
                {options.units.length > 0 && (
                    <Select
                        id={`${id}-unit`}
                        label={t.unit}
                        placeholder={t.all}
                        options={options.units}
                        value={filters.unit}
                        onChange={(event) => change({ unit: event.target.value })}
                    />
                )}
                <Select
                    id={`${id}-source`}
                    label={t.source}
                    options={sourceOptions}
                    value={filters.source}
                    onChange={(event) => change({ source: event.target.value })}
                />
                <Select
                    id={`${id}-voice`}
                    label={t.voice}
                    hint={t.voiceHint}
                    options={voiceOptions}
                    value={accent}
                    onChange={(event) => {
                        if (isAccent(event.target.value)) onAccentChange(event.target.value);
                    }}
                />
            </div>

            {active && (
                <div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            sentQuery.current = '';
                            setQ('');
                            visitWithFilters(indexUrl, EMPTY_FILTERS);
                        }}
                    >
                        {t.clear}
                    </Button>
                </div>
            )}
        </form>
    );
}
