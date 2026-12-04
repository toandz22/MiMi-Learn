import { useCallback, useEffect, useState } from 'react';

import { type AnswerSync } from '../lib/answer-sync';
import { saveStyle } from '../lib/save-style';
import { loadPlaySettings, newAttemptKey, type PlaySettings, savePlaySettings } from '../lib/settings';
import { StyleScope } from '../styles/style-scope';
import { type PlayPayload } from '../types';
import { FinishScreen } from './finish-screen';
import { PlayingScreen } from './playing-screen';
import { ReadyScreen } from './ready-screen';
import { StyleScreen } from './style-screen';

type Phase = 'ready' | 'style' | 'playing' | 'finished';

export type GameShellProps = {
    payload: PlayPayload;
    /**
     * Hàng đợi ghi kết quả. Không truyền (hoặc xem thử `mode = "preview"`) thì KHÔNG ghi attempt:
     * D7 dùng đúng khung này để cô xem thử như bé thấy.
     */
    sync?: AnswerSync | null;
};

/**
 * Khung chạy trò chơi dùng chung (P1.07): F3 sẵn sàng → các câu hỏi (F4...) → F8 hoàn thành → chơi lại.
 * Dùng được ở /play/{token} và trong trang xem thử của cô (D7); không phụ thuộc Inertia.
 * Visual style (P1.10): bé chọn ở F3b (chỉ khi cô cho phép), style áp cho phần chơi và màn hoàn thành; F3 và F3b giữ diện mạo Mimi (canvas).
 */
export function GameShell({ payload, sync = null }: GameShellProps) {
    const [phase, setPhase] = useState<Phase>('ready');
    const [settings, setSettings] = useState<PlaySettings>(() => {
        const saved = loadPlaySettings();
        // Cô tắt âm thanh của bài (D6) thì bắt đầu ở chế độ tắt tiếng; bé vẫn bật lại được bằng công tắc Âm thanh.
        return payload.settings?.sound === false ? { ...saved, sound: false } : saved;
    });
    const [stars, setStars] = useState(0);
    const [styleCode, setStyleCode] = useState(() => payload.style?.current ?? 'mimi');
    // Mỗi lần chơi một khóa riêng; máy chủ dựa vào đó để không tạo lượt trùng khi gửi lại.
    const [run, setRun] = useState(() => ({ id: 0, key: newAttemptKey(), startedAtMs: Date.now() }));

    // Xem thử hoặc chưa chọn bé thì không ghi attempt.
    const recorder = payload.mode === 'play' && payload.student && payload.attemptEndpoint ? sync : null;

    const changeSettings = useCallback((next: PlaySettings) => {
        setSettings(next);
        savePlaySettings(next);
    }, []);

    // Có mạng lại hoặc trang hiện lại thì gửi bù ngay, không chờ nhịp thử lại.
    useEffect(() => {
        if (!recorder) return;
        const flush = () => recorder.flush();
        const onVisible = () => document.visibilityState === 'visible' && flush();
        window.addEventListener('online', flush);
        document.addEventListener('visibilitychange', onVisible);

        return () => {
            window.removeEventListener('online', flush);
            document.removeEventListener('visibilitychange', onVisible);
        };
    }, [recorder]);

    const start = useCallback(() => {
        setRun((r) => ({ ...r, startedAtMs: Date.now() }));
        setStars(0);
        setPhase('playing');
    }, []);

    // F3b: chốt style (nhớ theo tên bé nếu có chỗ lưu) rồi vào trò đầu. Lưu hỏng thì thôi, không chặn ván chơi.
    const chooseStyle = useCallback(
        (code: string) => {
            setStyleCode(code);
            if (payload.mode === 'play' && payload.student && payload.style?.saveEndpoint) {
                void saveStyle(payload.style.saveEndpoint, payload.student.id, code);
            }
            start();
        },
        [payload.mode, payload.student, payload.style?.saveEndpoint, start],
    );

    const replay = useCallback(() => {
        setRun((r) => ({ id: r.id + 1, key: newAttemptKey(), startedAtMs: Date.now() }));
        setStars(0);
        setPhase('ready');
    }, []);

    const finished = useCallback((total: number) => {
        setStars(total);
        setPhase('finished');
    }, []);

    if (phase === 'ready') {
        return (
            <ReadyScreen
                key={`ready-${run.id}`}
                payload={payload}
                settings={settings}
                onSettingsChange={changeSettings}
                styleCode={styleCode}
                onChangeStyle={() => setPhase('style')}
                onStart={start}
            />
        );
    }

    if (phase === 'style') {
        return (
            <StyleScreen
                payload={payload}
                settings={settings}
                onSettingsChange={changeSettings}
                onBack={() => setPhase('ready')}
                onConfirm={chooseStyle}
            />
        );
    }

    if (phase === 'playing') {
        return (
            <StyleScope code={styleCode}>
                <PlayingScreen
                    key={`play-${run.id}`}
                    payload={payload}
                    settings={settings}
                    onSettingsChange={changeSettings}
                    attemptKey={run.key}
                    startedAtMs={run.startedAtMs}
                    sync={recorder}
                    onFinished={finished}
                    onExit={replay}
                />
            </StyleScope>
        );
    }

    return (
        <StyleScope code={styleCode}>
            <FinishScreen
                key={`finish-${run.id}`}
                payload={payload}
                stars={stars}
                sync={recorder}
                settings={settings}
                onSettingsChange={changeSettings}
                onReplay={replay}
            />
        </StyleScope>
    );
}
