import { Head, Link, router } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';
import { useState } from 'react';

import { ArrowRightIcon, PlayIcon, TickIcon } from '@/components/activities/icons';
import { ActivityStepBar } from '@/components/activities/step-bar';
import { Button } from '@/components/mimi';
import { fmt, lang } from '@/lang';
import BuilderLayout from '@/layouts/builder-layout';
import { cn } from '@/lib/utils';

type MissingWord = { id: number; headword: string };

type Props = {
    activity: { id: number; title: string; status: string; version: number | null; has_unpublished_changes: boolean };
    checklist: {
        word_count: number;
        images: { have: number; total: number; missing: MissingWord[] };
        voice: { have: number; total: number; accent: string; missing: MissingWord[] };
        games: string[];
        can_publish: boolean;
        blockers: string[];
    };
    frameUrl: string;
    errors: Record<string, string>;
};

type Device = 'phone' | 'tablet';

const t = lang.activities.d7;
/** Cỡ màn chơi trong khung (px, rộng × cao). Điện thoại là cỡ 390 của dự án; máy tính bảng dọc. */
const DEVICES: Record<Device, { width: number; height: number }> = { phone: { width: 390, height: 760 }, tablet: { width: 768, height: 900 } };
const MIN_WORDS_TO_PUBLISH = 3;

/**
 * D7. Xem thử trước khi giao (canvas D7). Khung điện thoại bên trái là CHÍNH màn chơi của bé (P1.07) ở chế độ xem thử:
 * cùng code, cùng trò, cùng giọng, nhưng không có bé nên không ghi kết quả. Danh sách kiểm là cổng: thiếu từ hoặc không còn
 * trò thì không xuất bản được; thiếu hình/giọng hiện cảnh báo kèm liên kết tới từ thiếu.
 */
export default function ActivityPreview({ activity, checklist, frameUrl, errors }: Props) {
    const [device, setDevice] = useState<Device>('phone');
    const [publishing, setPublishing] = useState(false);
    const size = DEVICES[device];
    const published = activity.status === 'published';
    const upToDate = published && !activity.has_unpublished_changes;
    const gameNames = checklist.games.map((code) => (lang.activities.d6.games.names as Record<string, string>)[code] ?? code).join(', ');

    function publish() {
        setPublishing(true);
        router.post(route('activities.publish', activity.id), {}, { preserveScroll: true, onFinish: () => setPublishing(false) });
    }

    return (
        <BuilderLayout>
            <Head title={t.pageTitle} />
            <ActivityStepBar step="preview" activityId={activity.id} title={activity.title} saveStatus="saved" />

            <main className="px-4 py-7 sm:px-10">
                <h1 className="text-[30px] leading-tight font-extrabold">{t.title}</h1>
                <p className="text-mimi-text-muted mt-1 text-base">{device === 'phone' ? t.subtitlePhone : t.subtitleTablet}</p>

                <div className="mt-3 flex flex-wrap items-start gap-8">
                    <div className="flex min-w-0 flex-[1_1_360px] flex-col items-center gap-3">
                        {/* Khung thiết bị theo canvas: viền 7px đen, bo 34px, nền xanh nhạt. Bên trong là màn chơi thật (iframe). */}
                        <div
                            className="border-mimi-text bg-mimi-play-bg shadow-mimi-phone w-full overflow-hidden rounded-[34px] border-[7px]"
                            style={{ maxWidth: size.width + 14 }}
                        >
                            <iframe
                                key={device}
                                title={t.frameTitle}
                                src={frameUrl}
                                className="block w-full bg-white"
                                style={{ height: size.height }}
                            />
                        </div>
                        <p className="text-mimi-text-muted text-center text-sm">{t.notRecorded}</p>
                    </div>

                    <div className="flex max-w-[440px] min-w-0 flex-[1_1_340px] flex-col gap-4 self-start">
                        <section className="shadow-mimi-lift border-mimi-pink-border rounded-3xl border-2 bg-white p-[22px]">
                            <h2 className="text-lg font-extrabold">{t.checklist.title}</h2>
                            <ul className="mt-3.5 flex flex-col gap-3">
                                <Check
                                    ok={checklist.word_count >= MIN_WORDS_TO_PUBLISH}
                                    text={fmt(t.checklist.words, { min: String(MIN_WORDS_TO_PUBLISH), count: String(checklist.word_count) })}
                                />
                                <Check
                                    ok={checklist.images.missing.length === 0}
                                    text={fmt(t.checklist.images, { have: String(checklist.images.have), total: String(checklist.images.total) })}
                                    missing={checklist.images.missing}
                                />
                                <Check
                                    ok={checklist.voice.missing.length === 0}
                                    text={fmt(t.checklist.voice, {
                                        accent:
                                            lang.speech.accents[checklist.voice.accent as keyof typeof lang.speech.accents] ?? checklist.voice.accent,
                                        have: String(checklist.voice.have),
                                        total: String(checklist.voice.total),
                                    })}
                                    missing={checklist.voice.missing}
                                />
                                <Check
                                    ok={checklist.games.length > 0}
                                    text={checklist.games.length > 0 ? fmt(t.games, { games: gameNames }) : t.noGames}
                                />
                            </ul>
                        </section>

                        <div role="radiogroup" aria-label={t.deviceLabel} className="flex flex-wrap gap-2">
                            {(['phone', 'tablet'] as const).map((key) => (
                                <button
                                    key={key}
                                    type="button"
                                    role="radio"
                                    aria-checked={device === key}
                                    onClick={() => setDevice(key)}
                                    className={cn(
                                        'mimi-focus inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 py-[5px] text-[15px] font-extrabold whitespace-nowrap',
                                        device === key
                                            ? 'bg-mimi-text shadow-mimi-pill-dark text-white'
                                            : 'bg-mimi-chip text-mimi-chip-ink shadow-mimi-pill-chip',
                                    )}
                                >
                                    {key === 'phone' ? t.devicePhone : t.deviceTablet}
                                </button>
                            ))}
                        </div>

                        {/* Trạng thái xuất bản: canvas chưa vẽ vì E1 chưa có; cần ở đây để cô xuất bản bài (chụp bản cố định). */}
                        <div className="flex flex-col gap-1">
                            <p className="text-mimi-text text-base font-bold">
                                {published ? fmt(t.statusPublished, { version: String(activity.version ?? 1) }) : t.statusDraft}
                            </p>
                            {activity.has_unpublished_changes && <p className="text-mimi-text-muted text-sm font-bold">{t.unpublished}</p>}
                            <p className="text-mimi-text-muted text-sm">{t.frozenNote}</p>
                            {errors.publish && (
                                <p role="alert" className="text-mimi-wrong-ink text-base font-bold">
                                    {errors.publish}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2.5">
                            {!upToDate && (
                                <Button fullWidth onClick={publish} disabled={!checklist.can_publish || publishing}>
                                    {publishing ? t.publishing : published ? t.publishAgain : t.publish}
                                </Button>
                            )}
                            {/* E1 (giao bài) làm ở P1.11: tạm trỏ tới trang "Sắp có"; chưa xuất bản thì khóa. */}
                            {published ? (
                                <Button asChild fullWidth size={upToDate ? 'lg' : 'md'} variant={upToDate ? 'primary' : 'outline'}>
                                    <Link href={route('assignments.index')}>
                                        {t.assign}
                                        <ArrowRightIcon size={20} />
                                    </Link>
                                </Button>
                            ) : (
                                <Button variant="outline" size="md" fullWidth disabled title={t.assignHint}>
                                    {t.assign}
                                    <ArrowRightIcon size={20} />
                                </Button>
                            )}
                            <Button asChild variant="outline" size="md" fullWidth>
                                <a href={frameUrl} target="_blank" rel="noopener">
                                    <PlayIcon size={18} />
                                    {t.playFull}
                                </a>
                            </Button>
                            <Button asChild variant="outline" size="md" fullWidth>
                                <Link href={route('activities.games', activity.id)}>{t.back}</Link>
                            </Button>
                        </div>
                        {!published && <p className="text-mimi-text-muted -mt-1 text-sm">{t.assignHint}</p>}
                    </div>
                </div>
            </main>
        </BuilderLayout>
    );
}

/** Một dòng của danh sách kiểm (canvas): vòng hồng có dấu tick khi đạt; chưa đạt thì vòng đỏ nhạt có dấu chấm than, kèm chữ (không chỉ dựa vào màu). */
function Check({ ok, text, missing = [] }: { ok: boolean; text: string; missing?: MissingWord[] }) {
    return (
        <li className="flex flex-col gap-1">
            <p className="flex items-center gap-2.5 text-base font-bold">
                {ok ? (
                    <span
                        role="img"
                        aria-label={t.checklist.okMark}
                        className="bg-mimi-pink flex size-[26px] flex-none items-center justify-center rounded-full text-white"
                    >
                        <TickIcon size={16} />
                    </span>
                ) : (
                    <span
                        role="img"
                        aria-label={t.checklist.warnMark}
                        className="bg-mimi-wrong-bg text-mimi-wrong-ink flex size-[26px] flex-none items-center justify-center rounded-full"
                    >
                        <CircleAlert aria-hidden="true" className="size-4" strokeWidth={3} />
                    </span>
                )}
                <span className={cn(!ok && 'text-mimi-wrong-ink')}>{text}</span>
            </p>
            {missing.length > 0 && (
                <div className="ml-9 text-sm">
                    <span className="text-mimi-text-muted font-bold">{t.checklist.missing} </span>
                    {missing.map((word, index) => (
                        <span key={word.id}>
                            {index > 0 && ', '}
                            <Link href={route('words.show', word.id)} className="text-mimi-link font-bold underline">
                                {word.headword}
                            </Link>
                        </span>
                    ))}
                    <p className="text-mimi-text-muted mt-1">{t.checklist.fix}</p>
                </div>
            )}
        </li>
    );
}
