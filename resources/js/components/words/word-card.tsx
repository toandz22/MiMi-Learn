import { Link } from '@inertiajs/react';
import { Check, ImageOff, Volume2 } from 'lucide-react';

import { Badge, Button } from '@/components/mimi';
import { fmt, lang } from '@/lang';
import { type Accent } from '@/lib/speech';
import { cn } from '@/lib/utils';

import { ipaFor, type WordCardData } from './types';

const t = lang.words.card;

type Props = {
    word: WordCardData;
    selected: boolean;
    accent: Accent;
    onToggle: (word: WordCardData) => void;
    onListen: (word: WordCardData) => void;
    /** Máy không đọc được tiếng Anh: khóa nút nghe (đã có dòng báo nhẹ ở đầu trang). */
    listenDisabled?: boolean;
};

/**
 * Thẻ từ ở C1: hình, từ, `/IPA/ · nghĩa`, nút nghe và nút Chọn. Bấm hình hoặc từ → C2.
 * Từ đã chọn có viền xanh ngọc, nền xanh ngọc nhạt và dấu tích (không chỉ dựa vào màu).
 */
export function WordCard({ word, selected, accent, onToggle, onListen, listenDisabled = false }: Props) {
    const ipa = ipaFor(word, accent);
    const href = route('words.show', word.id);

    return (
        <article
            data-selected={selected}
            className={cn(
                'rounded-mimi-card shadow-mimi-card flex h-full flex-col gap-3 border-2 p-3 transition-colors',
                selected ? 'border-mimi-teal bg-mimi-teal-50' : 'border-mimi-pink-border bg-white',
            )}
        >
            <Link
                href={href}
                tabIndex={-1}
                aria-hidden="true"
                className="rounded-mimi-field bg-mimi-pink-50 relative block aspect-square overflow-hidden"
            >
                {(word.image_thumb_url ?? word.image_url) ? (
                    <img
                        src={word.image_thumb_url ?? word.image_url ?? undefined}
                        alt=""
                        width={word.image_width ?? 400}
                        height={word.image_height ?? 400}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-contain"
                    />
                ) : (
                    <span className="text-mimi-text-muted flex size-full flex-col items-center justify-center gap-1 text-sm font-bold">
                        <ImageOff aria-hidden="true" className="size-8" />
                        {t.missingImage}
                    </span>
                )}
                {selected && (
                    <span className="bg-mimi-teal text-mimi-text absolute top-2 right-2 grid size-8 place-items-center rounded-full border-2 border-white">
                        <Check aria-hidden="true" className="size-5" strokeWidth={4} />
                    </span>
                )}
            </Link>

            <div className="min-w-0 flex-1">
                <h3 className="text-mimi-text text-2xl leading-tight font-extrabold break-words">
                    <Link href={href} className="mimi-focus rounded-md hover:underline">
                        {word.headword}
                    </Link>
                </h3>
                <p className="text-mimi-text-muted mt-1 text-base break-words">
                    {ipa && <span>{ipa} · </span>}
                    {word.meaning_vi}
                </p>
                {(word.missing_image || word.is_own) && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                        {word.is_own && <Badge tone="teal">{t.mine}</Badge>}
                        {word.image_state === 'processing' && <Badge tone="neutral">{t.imageProcessing}</Badge>}
                        {word.image_state === 'failed' && <Badge tone="wrong">{t.imageFailed}</Badge>}
                        {word.missing_image && word.image_state === null && <Badge tone="neutral">{t.missingImage}</Badge>}
                    </div>
                )}
            </div>

            <div className="flex gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0 px-3"
                    aria-label={fmt(t.listen, { word: word.headword })}
                    disabled={listenDisabled}
                    onClick={() => onListen(word)}
                >
                    <Volume2 aria-hidden="true" className="size-5" strokeWidth={3} />
                </Button>
                <Button
                    variant={selected ? 'secondary' : 'primary'}
                    size="sm"
                    className="flex-1 px-2 whitespace-nowrap"
                    aria-pressed={selected}
                    aria-label={fmt(selected ? t.unselectLabel : t.selectLabel, { word: word.headword })}
                    onClick={() => onToggle(word)}
                >
                    {selected ? t.selected : t.select}
                </Button>
            </div>
        </article>
    );
}
