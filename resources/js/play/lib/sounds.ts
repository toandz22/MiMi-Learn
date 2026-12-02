/**
 * Âm thanh nền tảng bằng Web Audio (không cần file), đúng mô tả ở docs/design-system.md mục 5:
 *  - đúng: "ting" hai nốt 880→1320Hz (0,22s), rồi 1320→1980Hz (0,3s) sau 130ms, sóng sine, âm lượng 0,12;
 *  - sai: 240→170Hz trong 0,28s, sóng tam giác.
 * Trình duyệt chỉ cho phát sau một thao tác chạm: `unlock()` gọi ở nút "Bắt đầu chơi".
 */
export type SoundKind = 'correct' | 'wrong';

type AudioContextCtor = typeof AudioContext;

export type Sounds = {
    unlock(): void;
    play(kind: SoundKind): void;
};

export function createSounds(getContext?: () => AudioContext | null): Sounds {
    let ctx: AudioContext | null = null;

    const context = (): AudioContext | null => {
        if (ctx) return ctx;
        try {
            if (getContext) {
                ctx = getContext();
            } else {
                const Ctor: AudioContextCtor | undefined =
                    typeof window !== 'undefined'
                        ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext)
                        : undefined;
                ctx = Ctor ? new Ctor() : null;
            }
        } catch {
            ctx = null;
        }

        return ctx;
    };

    function tone(c: AudioContext, type: OscillatorType, from: number, to: number, duration: number, volume: number, delay = 0) {
        const start = c.currentTime + delay;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(from, start);
        osc.frequency.exponentialRampToValueAtTime(to, start + duration);
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain).connect(c.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
    }

    return {
        unlock() {
            const c = context();
            if (c && c.state === 'suspended') void c.resume().catch(() => undefined);
        },
        play(kind) {
            const c = context();
            if (!c) return;
            try {
                if (c.state === 'suspended') void c.resume().catch(() => undefined);
                if (kind === 'correct') {
                    tone(c, 'sine', 880, 1320, 0.22, 0.12);
                    tone(c, 'sine', 1320, 1980, 0.3, 0.12, 0.13);
                } else {
                    tone(c, 'triangle', 240, 170, 0.28, 0.12);
                }
            } catch {
                // Máy không phát được: bé vẫn chơi bình thường, chỉ không có tiếng.
            }
        },
    };
}
