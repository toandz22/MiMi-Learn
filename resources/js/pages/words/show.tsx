import { Head, Link, router } from '@inertiajs/react';
import { ImageOff, LoaderCircle, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Badge, Button, Card } from '@/components/mimi';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { ageBandLabel } from '@/components/teacher/age-band';
import { PageContainer } from '@/components/teacher/page';
import { LicenseBlock } from '@/components/words/license-block';
import { SelectionBar } from '@/components/words/selection-bar';
import { type WordDetailData } from '@/components/words/types';
import { useWordSpeech } from '@/components/words/use-word-speech';
import { useImageProcessingPoll } from '@/hooks/use-image-processing-poll';
import { useWordSelection } from '@/hooks/use-word-selection';
import { fmt, lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { isAccent, type Accent } from '@/lib/speech';
import { recallWordListUrl } from '@/lib/word-list-url';

const t = lang.words.detail;

/** C2. Chi tiết từ: hình lớn, từ, IPA, nghĩa, câu ví dụ, nghe giọng Anh–Anh/Anh–Mỹ/chậm, nguồn hình và giấy phép. */
export default function WordShow({ word, defaultAccent }: { word: WordDetailData; defaultAccent: string }) {
    const accent: Accent = isAccent(defaultAccent) ? defaultAccent : 'en-GB';
    const { listen, notice, status } = useWordSpeech(accent);
    const { selected, store } = useWordSelection();
    const isSelected = selected.some((item) => item.id === word.id);
    // Chỉ biết địa chỉ danh sách đã nhớ sau khi trang chạy ở trình duyệt (render máy chủ không có storage).
    const [listUrl, setListUrl] = useState<string>(route('words.index'));
    useEffect(() => setListUrl(recallWordListUrl(route('words.index'))), []);

    // Ảnh đang xử lý trong queue: hỏi lại để hình hiện ngay khi xong.
    useImageProcessingPoll(word.image_state === 'processing', ['word']);
    const [duplicating, setDuplicating] = useState(false);

    const ipa = [word.ipa_gb, word.ipa_us && word.ipa_us !== word.ipa_gb ? word.ipa_us : null].filter(Boolean);

    return (
        <AppLayout
            breadcrumbs={[
                { title: lang.words.title, href: route('words.index') },
                { title: word.headword, href: route('words.show', word.id) },
            ]}
        >
            <Head title={word.headword} />
            <PageContainer>
                <div>
                    <Link href={listUrl} className="text-mimi-link hover:text-mimi-link-hover mimi-focus rounded-md text-base font-extrabold">
                        {t.back}
                    </Link>
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                    <Card
                        padding="none"
                        className="flex aspect-square max-h-[560px] w-full items-center justify-center overflow-hidden p-3 lg:self-start"
                    >
                        {word.image_url ? (
                            <img
                                src={word.image_url}
                                alt={word.headword}
                                width={word.image_width ?? 400}
                                height={word.image_height ?? 400}
                                decoding="async"
                                className="size-full object-contain"
                            />
                        ) : (
                            <span className="text-mimi-text-muted flex flex-col items-center gap-2 text-base font-bold">
                                {word.image_state === 'processing' ? (
                                    <LoaderCircle aria-hidden="true" className="size-14 animate-spin" />
                                ) : (
                                    <ImageOff aria-hidden="true" className="size-14" />
                                )}
                                {word.image_state === 'processing'
                                    ? lang.words.card.imageProcessing
                                    : word.image_state === 'failed'
                                      ? lang.words.card.imageFailed
                                      : lang.words.card.missingImage}
                            </span>
                        )}
                    </Card>

                    <div className="flex min-w-0 flex-col gap-5">
                        <header>
                            <h1 className="text-mimi-text text-5xl leading-tight font-extrabold break-words">{word.headword}</h1>
                            <p className="text-mimi-text-muted mt-2 text-xl break-words">
                                {ipa.length > 0 && <span>{ipa.join('  ')} · </span>}
                                {word.meaning_vi}
                            </p>
                            {word.spelling_us && (
                                <p className="text-mimi-text-muted mt-1 text-base">{fmt(t.usSpelling, { word: word.spelling_us })}</p>
                            )}
                            {(word.is_own || word.status === 'pending_review') && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {word.is_own && <Badge tone="teal">{t.mine}</Badge>}
                                    {word.is_own && word.status === 'pending_review' && <Badge tone="neutral">{t.pending}</Badge>}
                                </div>
                            )}
                        </header>

                        <section aria-label={t.pronunciation} className="flex flex-col gap-3">
                            <div className="flex flex-wrap gap-3">
                                <Button
                                    variant="secondary"
                                    size="md"
                                    disabled={status === 'unsupported'}
                                    onClick={() => void listen(word, { accent: 'en-GB' })}
                                >
                                    <Volume2 aria-hidden="true" className="size-5" strokeWidth={3} />
                                    {t.listenGb}
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="md"
                                    disabled={status === 'unsupported'}
                                    onClick={() => void listen(word, { accent: 'en-US' })}
                                >
                                    <Volume2 aria-hidden="true" className="size-5" strokeWidth={3} />
                                    {t.listenUs}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="md"
                                    disabled={status === 'unsupported'}
                                    onClick={() => void listen(word, { slow: true })}
                                >
                                    {t.listenSlow}
                                </Button>
                            </div>
                            <SpeechNotice message={notice} />
                        </section>

                        {word.example_sentence && (
                            <section className="flex flex-col gap-1">
                                <h2 className="text-mimi-text text-base font-extrabold">{t.example}</h2>
                                <p className="text-mimi-text text-xl font-semibold">{word.example_sentence}</p>
                                {word.example_vi && <p className="text-mimi-text-muted text-base">{word.example_vi}</p>}
                            </section>
                        )}

                        <ul className="flex flex-wrap items-center gap-2">
                            {word.topic && (
                                <li>
                                    <Badge tone="pink">
                                        {t.topic}: {word.topic}
                                    </Badge>
                                </li>
                            )}
                            {word.age_bands.length > 0 && (
                                <li>
                                    <Badge tone="teal">
                                        {t.age}: {word.age_bands.map(ageBandLabel).join(', ')}
                                    </Badge>
                                </li>
                            )}
                            {word.unit && (
                                <li>
                                    <Badge tone="neutral">
                                        {t.unit}: {word.unit}
                                    </Badge>
                                </li>
                            )}
                        </ul>

                        {word.image_state === 'processing' && (
                            <p role="status" className="text-mimi-text-muted text-base">
                                {t.imageProcessingNote}
                            </p>
                        )}
                        {word.image_state === 'failed' && <p className="text-mimi-wrong-ink text-base font-bold">{t.imageFailedNote}</p>}

                        <LicenseBlock license={word.license} />

                        <div className="flex flex-wrap gap-3">
                            <Button
                                variant={isSelected ? 'outline' : 'primary'}
                                aria-pressed={isSelected}
                                onClick={() => store.toggle({ id: word.id, headword: word.headword })}
                            >
                                {isSelected ? t.removeFromActivity : t.addToActivity}
                            </Button>
                            {/* Từ của cô: sửa thẳng. Từ chung chỉ xem nên nhân bản về "Từ của cô" rồi mới sửa. */}
                            {word.is_own ? (
                                <Button asChild variant="outline">
                                    <Link href={route('words.edit', word.id)}>{t.editWord}</Link>
                                </Button>
                            ) : (
                                <Button
                                    variant="outline"
                                    disabled={duplicating}
                                    onClick={() =>
                                        router.post(
                                            route('words.duplicate', word.id),
                                            {},
                                            { onStart: () => setDuplicating(true), onFinish: () => setDuplicating(false) },
                                        )
                                    }
                                >
                                    {t.editWord}
                                </Button>
                            )}
                            <Button asChild variant="outline">
                                <Link href={listUrl}>{t.backToList}</Link>
                            </Button>
                        </div>
                    </div>
                </div>

                <SelectionBar />
            </PageContainer>
        </AppLayout>
    );
}
