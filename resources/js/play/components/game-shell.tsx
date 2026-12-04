import { useCallback, useEffect, useMemo, useState } from 'react';

import { type AnswerSync } from '../lib/answer-sync';
import { rememberKid } from '../lib/kid-memory';
import { chooseStudent } from '../lib/parent-api';
import { saveStyle } from '../lib/save-style';
import { loadPlaySettings, newAttemptKey, type PlaySettings, savePlaySettings } from '../lib/settings';
import { StyleScope } from '../styles/style-scope';
import { type PlayPayload, type PlayStudent } from '../types';
import { FinishScreen } from './finish-screen';
import { GateScreen } from './parent/gate-screen';
import { PickScreen } from './parent/pick-screen';
import { PlayingScreen } from './playing-screen';
import { ReadyScreen } from './ready-screen';
import { StyleScreen } from './style-screen';

type Phase = 'pick' | 'ready' | 'style' | 'playing' | 'finished' | 'gate';

/** Chờ tối đa bấy lâu cho máy chủ trả style của bé; quá thì cứ vào chơi (style mặc định), không bắt phụ huynh đợi. */
const CHOOSE_TIMEOUT_MS = 2500;

export type GameShellProps = {
    payload: PlayPayload;
    /**
     * Hàng đợi ghi kết quả. Không truyền (hoặc xem thử `mode = "preview"`) thì KHÔNG ghi attempt:
     * D7 dùng đúng khung này để cô xem thử như bé thấy.
     */
    sync?: AnswerSync | null;
};

/**
 * Khung chạy trò chơi dùng chung (P1.07): [F1 phụ huynh chọn tên bé (P1.12)] → F3 sẵn sàng → các câu hỏi (F4...) → F8 hoàn thành
 * → [F9 cổng phụ huynh và kết quả nếu cô cho xem] → chơi lại.
 * F1 chỉ có ở link lớp thật (có `rosterEndpoint`); xem thử (D7, trang giới thiệu) vào thẳng F3 như trước.
 * Dùng được ở /play/{token} và trong trang xem thử của cô (D7); không phụ thuộc Inertia.
 * Visual style (P1.10): bé chọn ở F3b (chỉ khi cô cho phép), style áp cho phần chơi và màn hoàn thành; F3 và F3b giữ diện mạo Mimi (canvas).
 */
export function GameShell({ payload: initialPayload, sync = null }: GameShellProps) {
    const [phase, setPhase] = useState<Phase>(initialPayload.mode === 'play' && initialPayload.rosterEndpoint ? 'pick' : 'ready');
    // Bé đang chơi và style của bé: đổi khi phụ huynh chọn tên ở F1; máy chủ trả style bé đó đã nhớ.
    const [student, setStudent] = useState<PlayStudent | null>(initialPayload.student);
    const [styleInfo, setStyleInfo] = useState(initialPayload.style);
    // Bé chọn sẵn ở F1: `undefined` = bé của phiên hoặc bé nhớ trên máy; `null` = chưa chọn ai (sau `Chọn bé khác`).
    const [pickInitial, setPickInitial] = useState<number | null | undefined>(undefined);
    const payload = useMemo<PlayPayload>(() => ({ ...initialPayload, student, style: styleInfo }), [initialPayload, student, styleInfo]);
    const [settings, setSettings] = useState<PlaySettings>(() => {
        const saved = loadPlaySettings();
        // Cô tắt âm thanh của bài (D6) thì bắt đầu ở chế độ tắt tiếng; bé vẫn bật lại được bằng công tắc Âm thanh.
        return payload.settings?.sound === false ? { ...saved, sound: false } : saved;
    });
    const [stars, setStars] = useState(0);
    const [styleCode, setStyleCode] = useState(() => initialPayload.style?.current ?? 'mimi');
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

    // F1: phụ huynh bấm `Đưa cho con`. Nhớ bé trên máy, báo máy chủ (nhận lại style của bé), rồi sang F3 với khóa lượt chơi MỚI
    // (khóa gắn với một bé: máy chủ từ chối dùng lại khóa cho bé khác).
    const confirmStudent = useCallback(
        async (picked: PlayStudent) => {
            const endpoint = payload.studentEndpoint;
            if (endpoint) {
                rememberKid(endpoint, picked.id);
                const answer = await Promise.race([chooseStudent(endpoint, picked.id), new Promise<null>((r) => setTimeout(() => r(null), CHOOSE_TIMEOUT_MS))]);
                if (answer) {
                    setStyleInfo(answer.style);
                    setStyleCode(answer.style.current);
                } else if (picked.id !== student?.id) {
                    // Không hỏi được máy chủ thì không biết style bé nhớ: dùng style mặc định của bài, không đoán.
                    setStyleCode(payload.style?.default ?? 'mimi');
                }
            }
            setStudent(picked);
            setRun((r) => ({ id: r.id + 1, key: newAttemptKey(), startedAtMs: Date.now() }));
            setStars(0);
            setPhase('ready');
        },
        [payload.studentEndpoint, payload.style?.default, student?.id],
    );

    const otherKid = useCallback(() => {
        setPickInitial(null);
        setPhase('pick');
    }, []);

    // F3 `Đổi tên bé` quay về F1 và vẫn chọn sẵn bé hiện tại (đổi ý thì bấm tên khác).
    const otherKidKeepingChoice = useCallback(() => {
        setPickInitial(student?.id ?? null);
        setPhase('pick');
    }, [student?.id]);

    const replay = useCallback(() => {
        setRun((r) => ({ id: r.id + 1, key: newAttemptKey(), startedAtMs: Date.now() }));
        setStars(0);
        setPhase('ready');
    }, []);

    const finished = useCallback((total: number) => {
        setStars(total);
        setPhase('finished');
    }, []);

    if (phase === 'pick') {
        return (
            <PickScreen
                key={`pick-${run.id}-${String(pickInitial)}`}
                payload={payload}
                settings={settings}
                onSettingsChange={changeSettings}
                scope={payload.studentEndpoint ?? ''}
                initialId={pickInitial}
                onConfirm={confirmStudent}
            />
        );
    }

    if (phase === 'gate') {
        return (
            <GateScreen
                key={`gate-${run.id}`}
                payload={payload}
                attemptKey={run.key}
                sync={recorder}
                onOtherKid={otherKid}
                onReplay={payload.allowReplay ? replay : null}
            />
        );
    }

    if (phase === 'ready') {
        return (
            <ReadyScreen
                key={`ready-${run.id}`}
                payload={payload}
                settings={settings}
                onSettingsChange={changeSettings}
                styleCode={styleCode}
                onChangeStyle={() => setPhase('style')}
                onChangeStudent={payload.mode === 'play' && payload.rosterEndpoint ? otherKidKeepingChoice : null}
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
                onReplay={payload.mode === 'preview' || payload.allowReplay ? replay : null}
                onOpenParent={recorder && payload.parent?.enabled ? () => setPhase('gate') : null}
            />
        </StyleScope>
    );
}
