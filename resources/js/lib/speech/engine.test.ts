import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSpeechEngine } from './engine';
import { RATE_VALUES, SLOW_REPLAY_RATE } from './types';

type FakeUtterance = {
    text: string;
    lang: string;
    voice: SpeechSynthesisVoice | null;
    rate: number;
    pitch: number;
    volume: number;
    onend: (() => void) | null;
    onerror: ((event: { error: string }) => void) | null;
};

const makeVoice = (name: string, lang: string): SpeechSynthesisVoice => ({ name, lang, default: false, localService: true, voiceURI: name });

function makeSynth(initialVoices: SpeechSynthesisVoice[] = []) {
    let voices = initialVoices;
    const listeners = new Set<() => void>();
    const spoken: FakeUtterance[] = [];
    const synth = {
        getVoices: vi.fn(() => voices),
        speak: vi.fn((utterance: FakeUtterance) => {
            spoken.push(utterance);
        }),
        cancel: vi.fn(),
        resume: vi.fn(),
        addEventListener: vi.fn((_: string, listener: () => void) => listeners.add(listener)),
        removeEventListener: vi.fn((_: string, listener: () => void) => listeners.delete(listener)),
    };

    return {
        synth: synth as unknown as SpeechSynthesis,
        spoken,
        raw: synth,
        setVoices(next: SpeechSynthesisVoice[], fireEvent = true) {
            voices = next;
            if (fireEvent) listeners.forEach((listener) => listener());
        },
    };
}

const createUtterance = (text: string) =>
    ({ text, lang: '', voice: null, rate: 1, pitch: 1, volume: 1, onend: null, onerror: null }) as unknown as SpeechSynthesisUtterance;

const gbFemale = makeVoice('Google UK English Female', 'en-GB');
const gbMale = makeVoice('Google UK English Male', 'en-GB');
const usFemale = makeVoice('Microsoft Zira', 'en-US');

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

describe('trạng thái giọng', () => {
    it('không có speechSynthesis: unsupported, speak trả "unsupported" và không ném lỗi', async () => {
        const engine = createSpeechEngine({ synth: null, createUtterance });

        expect(engine.getState().status).toBe('unsupported');
        await expect(engine.speak('cat')).resolves.toBe('unsupported');
        expect(() => engine.unlock()).not.toThrow();
        expect(() => engine.cancel()).not.toThrow();
    });

    it('có giọng ngay từ đầu: ready', () => {
        const { synth } = makeSynth([gbFemale]);
        const engine = createSpeechEngine({ synth, createUtterance });

        expect(engine.getState().status).toBe('ready');
    });

    it('giọng nạp chậm: loading rồi ready khi bắn voiceschanged, và báo cho người nghe', () => {
        const fake = makeSynth([]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });
        const listener = vi.fn();
        engine.subscribe(listener);

        expect(engine.getState().status).toBe('loading');

        fake.setVoices([gbFemale, usFemale]);

        expect(engine.getState().status).toBe('ready');
        expect(engine.getState().voices).toHaveLength(2);
        expect(listener).toHaveBeenCalled();
    });

    it('trình duyệt không bắn voiceschanged nhưng giọng có sau đó: tìm thấy nhờ hỏi lại định kỳ', () => {
        const fake = makeSynth([]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        fake.setVoices([gbFemale], false);
        vi.advanceTimersByTime(300);

        expect(engine.getState().status).toBe('ready');
    });

    it('máy không có giọng tiếng Anh: sau thời gian chờ chuyển sang no-voice (không treo ở loading)', () => {
        const fake = makeSynth([makeVoice('Google Tiếng Việt', 'vi-VN')]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance, voiceLoadTimeoutMs: 1000 });

        expect(engine.getState().status).toBe('loading');
        vi.advanceTimersByTime(1100);

        expect(engine.getState().status).toBe('no-voice');
        expect(engine.select().match).toBe('none');
    });
});

describe('speak', () => {
    it('đặt giọng, vùng và tốc độ theo cài đặt', async () => {
        const fake = makeSynth([gbFemale, gbMale, usFemale]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        const done = engine.speak('cat', { accent: 'en-GB', gender: 'male', rate: 'normal' });
        const utterance = fake.spoken[0];

        expect(utterance.text).toBe('cat');
        expect(utterance.voice).toBe(gbMale);
        expect(utterance.lang).toBe('en-GB');
        expect(utterance.rate).toBe(RATE_VALUES.normal);

        utterance.onend?.();
        await expect(done).resolves.toBe('ended');
    });

    it('đổi tốc độ có hiệu lực: Chậm < Vừa < Thường', () => {
        const fake = makeSynth([gbFemale]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        void engine.speak('cat', { rate: 'slow' });
        void engine.speak('cat', { rate: 'medium' });
        void engine.speak('cat', { rate: 'normal' });

        const [slow, medium, normal] = fake.spoken.map((utterance) => utterance.rate);
        expect(slow).toBeLessThan(medium);
        expect(medium).toBeLessThan(normal);
    });

    it('speakSlow đọc chậm hơn mức Chậm', () => {
        const fake = makeSynth([gbFemale]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        void engine.speakSlow('butterfly', { rate: 'normal' });

        expect(fake.spoken[0].rate).toBe(SLOW_REPLAY_RATE);
        expect(SLOW_REPLAY_RATE).toBeLessThan(RATE_VALUES.slow);
    });

    it('gọi câu mới thì hủy câu đang đọc và báo "cancelled" cho câu cũ', async () => {
        const fake = makeSynth([gbFemale]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        const first = engine.speak('cat');
        const callsBefore = fake.raw.cancel.mock.calls.length;
        const second = engine.speak('butterfly');

        expect(fake.raw.cancel.mock.calls.length).toBeGreaterThan(callsBefore);
        await expect(first).resolves.toBe('cancelled');

        fake.spoken[1].onend?.();
        await expect(second).resolves.toBe('ended');
    });

    it('cancel() dừng câu đang đọc', async () => {
        const fake = makeSynth([gbFemale]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        const pending = engine.speak('cat');
        engine.cancel();

        expect(fake.raw.cancel).toHaveBeenCalled();
        await expect(pending).resolves.toBe('cancelled');
    });

    it('máy không có giọng: vẫn thử đọc theo lang, không ném lỗi', async () => {
        const fake = makeSynth([]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance, voiceLoadTimeoutMs: 500 });
        vi.advanceTimersByTime(600);

        const pending = engine.speak('cat', { accent: 'en-US' });
        expect(fake.spoken[0].voice).toBeNull();
        expect(fake.spoken[0].lang).toBe('en-US');

        // Không có `end` nào cả: lời hứa vẫn phải kết thúc (không treo).
        vi.advanceTimersByTime(10_000);
        await expect(pending).resolves.toBe('timeout');
    });

    it('chuỗi rỗng không đọc gì', async () => {
        const fake = makeSynth([gbFemale]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        await expect(engine.speak('   ')).resolves.toBe('empty');
        expect(fake.spoken).toHaveLength(0);
    });

    it('lỗi not-allowed là "blocked", lỗi khác là "error", đều không ném', async () => {
        const fake = makeSynth([gbFemale]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        const blocked = engine.speak('cat');
        fake.spoken[0].onerror?.({ error: 'not-allowed' });
        await expect(blocked).resolves.toBe('blocked');

        const failed = engine.speak('cat');
        fake.spoken[1].onerror?.({ error: 'synthesis-failed' });
        await expect(failed).resolves.toBe('error');
    });

    it('speechSynthesis ném lỗi khi speak: trả "error", không ném ra ngoài', async () => {
        const fake = makeSynth([gbFemale]);
        fake.raw.speak.mockImplementation(() => {
            throw new Error('boom');
        });
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        await expect(engine.speak('cat')).resolves.toBe('error');
    });
});

describe('unlock', () => {
    it('phát một câu rỗng, âm lượng 0 trong lần chạm đầu', () => {
        const fake = makeSynth([gbFemale]);
        const engine = createSpeechEngine({ synth: fake.synth, createUtterance });

        engine.unlock();

        expect(fake.raw.resume).toHaveBeenCalled();
        expect(fake.spoken).toHaveLength(1);
        expect(fake.spoken[0].text).toBe('');
        expect(fake.spoken[0].volume).toBe(0);
    });
});
