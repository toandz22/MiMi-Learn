import { ArrowRight, Check } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/mimi/button';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { useMediaQuery } from '../../hooks/use-media-query';
import { agreePrivacy, hasAgreedPrivacy, loadRememberedKid } from '../../lib/kid-memory';
import { fetchRoster } from '../../lib/parent-api';
import { type PlaySettings } from '../../lib/settings';
import { type PlayPayload, type Roster, type RosterStudent } from '../../types';
import { MimiCoach } from '../mimi-coach';
import { usePlayRuntime } from '../play-runtime';
import { kidColor, kidInitial } from './kid-colors';
import { ParentFrame } from './parent-frame';

/** Canvas: "Lớp [Tên lớp]". Tên lớp cô đặt hay đã có chữ "Lớp" ("Lớp Chồi 1"): không nhắc lại ("Lớp Lớp Chồi 1"). */
function classLabel(name: string): string {
    return /^lớp\s/iu.test(name.trim()) ? name.trim() : `Lớp ${name.trim()}`;
}

type RosterState = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; roster: Roster };

/**
 * F1. Phụ huynh mở link từ Zalo, chọn tên con (canvas Parent, F1L). Chọn từ danh sách lớp, KHÔNG có ô gõ tên.
 * Danh sách và tên lớp lấy qua endpoint riêng (không nằm trong HTML của trang). Chạm tên: Mimi vui, đọc "Hello <tên>".
 * Điện thoại: một cột, danh sách một cột; laptop (≥ 1024px): hai cột, danh sách lưới 2 cột. Lần đầu có thông báo quyền riêng tư và đồng ý.
 */
export function PickScreen({
    payload,
    settings,
    onSettingsChange,
    scope,
    initialId,
    onConfirm,
}: {
    payload: PlayPayload;
    settings: PlaySettings;
    onSettingsChange: (settings: PlaySettings) => void;
    /** Khóa nhớ bé theo link (địa chỉ chọn bé có token). */
    scope: string;
    /** Bé chọn sẵn: bé đang chơi ở link này (phiên), nếu không thì bé nhớ trên máy; `null` = chưa chọn ai ("Chọn bé khác"). */
    initialId: number | null | undefined;
    /** Phụ huynh bấm `Đưa cho con`: khung báo máy chủ, nhớ bé, rồi sang F3. */
    onConfirm: (student: RosterStudent) => Promise<void> | void;
}) {
    const text = lang.play.pick;
    const wide = useMediaQuery('(min-width: 1024px)');
    const [state, setState] = useState<RosterState>({ status: 'loading' });
    const [pickedId, setPickedId] = useState<number | null>(null);
    const [busy, setBusy] = useState(false);
    const [agreed, setAgreed] = useState(() => hasAgreedPrivacy());
    const [attempt, setAttempt] = useState(0);

    const runtime = usePlayRuntime(payload.voice, settings, onSettingsChange, { mood: 'idle', tone: 'default', text: text.bubbleAsk }, text.bubbleSleepy);

    // Tải danh sách. Chọn sẵn bé của lần trước nếu bé còn trong lớp.
    useEffect(() => {
        const endpoint = payload.rosterEndpoint;
        if (!endpoint) return;
        let cancelled = false;
        setState({ status: 'loading' });
        void fetchRoster(endpoint).then((roster) => {
            if (cancelled) return;
            if (!roster) return setState({ status: 'failed' });
            setState({ status: 'ready', roster });
            const wanted = initialId === undefined ? (payload.student?.id ?? loadRememberedKid(scope)) : initialId;
            const found = roster.students.find((s) => s.id === wanted);
            if (found) {
                setPickedId(found.id);
                runtime.say(fmt(text.bubbleChosen, { name: found.name }), { mood: 'happy' });
            }
        });

        return () => {
            cancelled = true;
        };
        // Tải lại khi bấm "Thử lại"; các giá trị còn lại đứng yên trong suốt màn này.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [attempt]);

    const roster = state.status === 'ready' ? state.roster : null;
    const students = roster?.students ?? [];
    const picked = students.find((s) => s.id === pickedId) ?? null;

    const pick = useCallback(
        (student: RosterStudent) => {
            setPickedId(student.id);
            runtime.unlock();
            runtime.say(fmt(text.bubbleChosen, { name: student.name }), { mood: 'happy' });
            if (runtime.settings.sound) runtime.speak(fmt(text.speakHello, { name: student.name }));
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [runtime.settings.sound, runtime.say, runtime.speak, runtime.unlock],
    );

    async function confirm() {
        if (!picked || busy) return;
        runtime.unlock(); // lần chạm này mở khóa âm thanh cho cả ván chơi (F3 cũng mở lại)
        setBusy(true);
        try {
            await onConfirm(picked);
        } finally {
            setBusy(false);
        }
    }

    const dueLabel = payload.dueOn ? fmt(text.due, { date: payload.dueOn }) : null;
    const classroom = roster?.classroomName;

    const infoCard = (
        <section
            aria-label={payload.title}
            className="border-mimi-pink-border shadow-mimi-lift rounded-3xl border-2 bg-white px-[18px] py-4 lg:rounded-[28px] lg:px-[26px] lg:py-[22px]"
        >
            <p className="text-mimi-text-muted text-sm font-bold lg:text-base">
                {classroom ? fmt(text.label, { classroom: classLabel(classroom) }) : text.labelNoClassroom}
            </p>
            <h1 className="mt-1 text-[22px] leading-tight font-extrabold lg:text-[32px]">{payload.title}</h1>
            <div className="mt-2.5 flex flex-wrap gap-2 lg:mt-3.5 lg:gap-2.5">
                <span className="bg-mimi-pink-50 text-mimi-link shadow-mimi-pill-soft rounded-full px-2.5 py-1 text-sm font-bold lg:px-3.5 lg:py-1.5 lg:text-base">
                    {fmt(text.words, { count: String(payload.wordCount) })}
                </span>
                <span className="bg-mimi-teal-chip text-mimi-teal-ink shadow-mimi-pill-teal rounded-full px-2.5 py-1 text-sm font-bold lg:px-3.5 lg:py-1.5 lg:text-base">
                    {fmt(text.minutes, { minutes: String(payload.estimatedMinutes) })}
                </span>
                {dueLabel && (
                    <span className="bg-mimi-chip text-mimi-chip-ink shadow-mimi-pill-chip rounded-full px-2.5 py-1 text-sm font-bold lg:px-3.5 lg:py-1.5 lg:text-base">
                        {dueLabel}
                    </span>
                )}
            </div>
        </section>
    );

    const mimi = (
        <MimiCoach
            coach={runtime.coach}
            animated={runtime.settings.fx}
            layout={wide ? 'above' : 'beside'}
            size={wide ? 230 : 78}
            onTap={() => {
                runtime.unlock();
                runtime.say(lang.play.ready.mimiTap, { mood: 'happy' });
            }}
        />
    );

    const list = (() => {
        if (state.status === 'loading') {
            return (
                <p role="status" className="text-mimi-text-muted py-6 text-center text-base font-semibold lg:text-left lg:text-lg">
                    {text.loading}
                </p>
            );
        }
        if (state.status === 'failed') {
            return (
                <div role="alert" className="flex flex-col items-center gap-3 py-4 lg:items-start">
                    <p className="text-mimi-wrong-ink text-base font-bold lg:text-lg">{text.loadFailed}</p>
                    <Button size="md" variant="outline" onClick={() => setAttempt((n) => n + 1)}>
                        {text.retry}
                    </Button>
                </div>
            );
        }
        if (students.length === 0) {
            return (
                <p role="status" className="text-mimi-text-muted py-4 text-base font-semibold lg:text-lg">
                    {text.emptyClass}
                </p>
            );
        }

        return (
            <ul
                aria-label={text.listLabel}
                data-testid="kid-list"
                className="flex min-h-0 flex-col gap-2.5 lg:grid lg:grid-cols-2 lg:gap-[18px]"
            >
                {students.map((student) => {
                    const selected = student.id === pickedId;
                    const color = kidColor(student.id);

                    return (
                        <li key={student.id} className="contents">
                            <button
                                type="button"
                                aria-pressed={selected}
                                onClick={() => pick(student)}
                                className={cn(
                                    'mimi-focus text-mimi-text shadow-mimi-game-card flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-[20px] border-[3px] px-3.5 py-2 text-left text-lg font-bold transition-transform active:translate-y-1 active:shadow-none lg:min-h-20 lg:gap-4 lg:rounded-3xl lg:px-5 lg:py-2.5 lg:text-2xl',
                                    selected ? 'bg-mimi-pink-50 border-mimi-pink' : 'border-mimi-pink-border bg-white',
                                )}
                            >
                                <span
                                    aria-hidden="true"
                                    className="grid size-[34px] flex-none place-items-center rounded-full text-base font-extrabold lg:size-12 lg:text-[22px]"
                                    style={{ background: color.bg, color: color.ink }}
                                >
                                    {kidInitial(student.name)}
                                </span>
                                <span className="min-w-0 flex-1 truncate">{student.name}</span>
                                {selected && (
                                    <>
                                        <Check className="text-mimi-pink size-6 flex-none lg:size-[30px]" strokeWidth={3} aria-hidden="true" />
                                        <span className="sr-only">{text.selected}</span>
                                    </>
                                )}
                            </button>
                        </li>
                    );
                })}
            </ul>
        );
    })();

    const nextButton = (
        <Button
            size="lg"
            fullWidth={!wide}
            disabled={!picked || busy}
            onClick={confirm}
            className="min-h-[60px] text-xl lg:min-h-[72px] lg:px-12 lg:text-2xl"
            data-testid="kid-next"
        >
            {picked ? text.next : text.nextDisabled}
            {picked && <ArrowRight className="size-[22px] lg:size-[26px]" strokeWidth={3} aria-hidden="true" />}
        </Button>
    );

    return (
        <>
            <ParentFrame badge="wide" decor settings={runtime.settings} onSettingsChange={runtime.changeSettings}>
                <SpeechNotice message={runtime.speechNotice} />
                <div className="flex flex-1 flex-col gap-[18px] lg:min-h-0 lg:flex-row lg:items-stretch lg:gap-[72px]">
                    <div className="flex flex-col gap-[18px] lg:w-[440px] lg:flex-none lg:justify-center lg:gap-[22px]">
                        {infoCard}
                        {mimi}
                    </div>

                    <div className="flex flex-1 flex-col gap-[18px] lg:min-w-0 lg:justify-center lg:gap-[26px]">
                        <h2 className="hidden text-[34px] leading-tight font-extrabold lg:block">{text.titleWide}</h2>
                        {list}
                        {/* Điện thoại: lớp có thể có hàng chục bé nên nút dính đáy màn, phụ huynh không phải cuộn tìm nút. */}
                        <div className="bg-mimi-page sticky bottom-0 -mx-5 flex flex-col gap-3.5 px-5 pt-2 pb-1 lg:static lg:mx-0 lg:mt-1.5 lg:flex-row lg:items-center lg:gap-6 lg:bg-transparent lg:p-0">
                            {nextButton}
                            <p className="text-mimi-text-muted text-center text-sm lg:text-left lg:text-[17px]">
                                {picked ? (wide ? text.hintWide : text.hint) : text.notFound}
                            </p>
                        </div>
                    </div>
                </div>
            </ParentFrame>
            {!agreed && (
                <PrivacyNotice
                    onAgree={() => {
                        agreePrivacy();
                        setAgreed(true);
                    }}
                />
            )}
        </>
    );
}

/** Thông báo quyền riêng tư ngắn lần đầu mở link, có đồng ý (PRD mục 8). Chưa có trên canvas [Suy ra]. */
function PrivacyNotice({ onAgree }: { onAgree: () => void }) {
    const text = lang.play.privacy;

    return (
        <div className="bg-mimi-text/45 fixed inset-0 z-40 grid place-items-center p-5" data-testid="privacy-notice">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="privacy-title"
                className="border-mimi-pink-border shadow-mimi-lift flex w-full max-w-[440px] flex-col gap-3.5 rounded-[28px] border-2 bg-white p-6 text-center"
            >
                <h2 id="privacy-title" className="text-[22px] font-extrabold">
                    {text.title}
                </h2>
                <p className="text-mimi-text-muted text-base leading-relaxed">{text.text}</p>
                <Button size="lg" fullWidth autoFocus onClick={onAgree}>
                    {text.agree}
                </Button>
            </div>
        </div>
    );
}
