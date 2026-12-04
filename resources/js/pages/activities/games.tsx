import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import { GAME_DISPLAY_ORDER, GamePicker } from '@/components/activities/game-picker';
import { PrintIcon } from '@/components/activities/icons';
import { ActivityStepBar } from '@/components/activities/step-bar';
import { StyleBlock } from '@/components/activities/style-block';
import { Badge, Button, Card, Checkbox } from '@/components/mimi';
import { VoicePicker } from '@/components/speech/voice-picker';
import { useAutosave } from '@/hooks/use-autosave';
import { fmt, lang } from '@/lang';
import BuilderLayout from '@/layouts/builder-layout';
import { type GameAvailability, setDefaultStyle, type StyleState, toggleGame, toggleStyle } from '@/lib/activity-draft';
import { type VoiceSettings } from '@/lib/speech';

type Settings = {
    shuffle_questions: boolean;
    shuffle_options: boolean;
    time_limit: boolean;
    sound: boolean;
    show_explanation: boolean;
};

type Props = {
    activity: {
        id: number;
        title: string;
        status: string;
        games: string[];
        settings: Settings;
        voice: VoiceSettings;
        visual_style: string;
        allowed_styles: string[];
        kid_can_pick_style: boolean;
    };
    words: { id: number; headword: string; image_thumb_url: string | null }[];
    availability: GameAvailability;
    gameOrder: string[];
    styles: string[];
};

type Patch = Partial<Pick<Props['activity'], 'title' | 'games' | 'settings' | 'voice' | 'visual_style' | 'allowed_styles' | 'kid_can_pick_style'>>;

const t = lang.activities.d6;

/** D6. Chọn trò chơi và cài đặt (canvas D6): cột trái trò chơi + visual style; cột phải cài đặt, giọng đọc, nút xem thử. Mọi thay đổi tự lưu nháp. */
export default function ActivityGames({ activity, words, availability, gameOrder, styles }: Props) {
    const { autosave, status } = useAutosave<Patch>(route('activities.update', activity.id));
    const [title, setTitle] = useState(activity.title);
    const [games, setGames] = useState(activity.games);
    const [settings, setSettings] = useState(activity.settings);
    const [voice, setVoice] = useState(activity.voice);
    const [style, setStyle] = useState<StyleState>({
        visual_style: activity.visual_style,
        allowed_styles: activity.allowed_styles,
        kid_can_pick_style: activity.kid_can_pick_style,
    });

    function changeStyle(next: StyleState) {
        setStyle(next);
        // Luôn gửi đủ ba trường để máy chủ nhớ tập style kể cả khi cô tạm tắt "Cho bé tự chọn style".
        autosave.queue({ visual_style: next.visual_style, allowed_styles: next.allowed_styles, kid_can_pick_style: next.kid_can_pick_style });
    }

    function changeSetting(key: keyof Settings, value: boolean) {
        const next = { ...settings, [key]: value };
        setSettings(next);
        autosave.queue({ settings: next });
    }

    async function go(href: string) {
        await autosave.flush();
        router.visit(href);
    }

    const gameNames = games.map((code) => (t.games.names as Record<string, string>)[code] ?? code);
    const settingsTitle =
        gameNames.length === 1
            ? fmt(t.settings.titleGame, { game: gameNames[0] })
            : gameNames.length > 1
              ? fmt(t.settings.titleMany, { count: String(gameNames.length) })
              : t.settings.title;

    return (
        <BuilderLayout>
            <Head title={t.pageTitle} />
            <ActivityStepBar
                step="output"
                activityId={activity.id}
                title={title}
                onTitleChange={(next) => {
                    setTitle(next);
                    // Tên rỗng chưa lưu (máy chủ bắt buộc có tên); đợi cô gõ xong.
                    if (next.trim() !== '') autosave.queue({ title: next });
                }}
                saveStatus={status === 'idle' ? 'saved' : status}
                beforeLeave={() => autosave.flush()}
            />

            <main className="flex flex-wrap items-start gap-6 px-4 py-7 sm:px-10">
                <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-4">
                    <div>
                        <h1 className="text-[30px] leading-tight font-extrabold">{t.games.title}</h1>
                        <p className="text-mimi-text-muted mt-1 text-base">{t.games.hint}</p>
                    </div>

                    <GamePicker
                        order={GAME_DISPLAY_ORDER}
                        selected={games}
                        availability={availability}
                        onToggle={(code) => {
                            const next = toggleGame(games, code, gameOrder, availability);
                            setGames(next);
                            autosave.queue({ games: next });
                        }}
                    />
                    {games.length === 0 && (
                        <p className="text-mimi-wrong-ink text-base font-bold" role="status">
                            {t.games.none}
                        </p>
                    )}

                    <StyleBlock
                        styles={styles}
                        state={style}
                        onToggleKidPick={(on) => changeStyle({ ...style, kid_can_pick_style: on })}
                        onDefaultChange={(code) => changeStyle(setDefaultStyle(style, code, styles))}
                        onToggleStyle={(code) => changeStyle(toggleStyle(style, code, styles))}
                        sampleHref={(code) => `${route('activities.preview.play', activity.id)}?style=${encodeURIComponent(code)}`}
                    />
                </div>

                <aside className="flex max-w-[400px] min-w-0 flex-[1_1_320px] flex-col gap-4 self-start">
                    <Card className="shadow-mimi-lift flex flex-col gap-1.5 rounded-3xl p-[22px] sm:p-[22px]">
                        <h2 className="text-lg font-extrabold">{settingsTitle}</h2>
                        <Checkbox
                            label={t.settings.shuffleQuestions}
                            checked={settings.shuffle_questions}
                            onChange={(e) => changeSetting('shuffle_questions', e.target.checked)}
                        />
                        <Checkbox
                            label={t.settings.shuffleOptions}
                            checked={settings.shuffle_options}
                            onChange={(e) => changeSetting('shuffle_options', e.target.checked)}
                        />
                        {/* Hẹn giờ và lời giải chưa có ở màn chơi Phase 1: khóa kèm "Sắp có", không hứa tính năng chưa có. */}
                        <Checkbox
                            label={
                                <span className="inline-flex flex-wrap items-center gap-2">
                                    {t.settings.timeLimit} <Badge tone="pink">{t.settings.soon}</Badge>
                                </span>
                            }
                            checked={false}
                            disabled
                            readOnly
                        />
                        <Checkbox label={t.settings.sound} checked={settings.sound} onChange={(e) => changeSetting('sound', e.target.checked)} />
                        <Checkbox
                            label={
                                <span className="inline-flex flex-wrap items-center gap-2">
                                    {t.settings.showExplanation} <Badge tone="pink">{t.settings.soon}</Badge>
                                </span>
                            }
                            checked={false}
                            disabled
                            readOnly
                        />
                    </Card>

                    <Card className="shadow-mimi-lift flex flex-col gap-3 rounded-3xl p-[22px] sm:p-[22px]">
                        <h2 className="text-lg font-extrabold">{t.voice.title}</h2>
                        <p className="text-mimi-text-muted text-sm leading-[1.45]">{t.voice.hint}</p>
                        <VoicePicker
                            variant="pills"
                            value={voice}
                            sampleText={words[0]?.headword}
                            onChange={(next) => {
                                setVoice(next);
                                autosave.queue({ voice: next });
                            }}
                        />
                        <p className="text-mimi-text-muted text-[13px] leading-[1.45]">{t.voice.note}</p>
                    </Card>

                    <div className="flex flex-col gap-2.5">
                        <Button asChild fullWidth>
                            <Link
                                href={route('activities.preview', activity.id)}
                                onClick={(event) => {
                                    event.preventDefault();
                                    void go(route('activities.preview', activity.id));
                                }}
                            >
                                {t.actions.preview}
                            </Link>
                        </Button>
                        {/* D8 (phiếu in) làm ở P2: giữ nút đúng chỗ canvas nhưng khóa, kèm "Sắp có". */}
                        <Button variant="outline" size="md" fullWidth disabled className="px-4 whitespace-nowrap">
                            <PrintIcon size={20} />
                            {t.actions.worksheet}
                            <Badge tone="pink">{t.actions.soon}</Badge>
                        </Button>
                    </div>
                </aside>
            </main>
        </BuilderLayout>
    );
}
