import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSpeechEngine, DEFAULT_VOICE_SETTINGS, type SpeechEngine, type VoiceSettings } from '@/lib/speech';

import { VoicePicker } from './voice-picker';

// Engine giả dùng chung cho hook useSpeech trong test.
let engine: SpeechEngine;
let spoken: { text: string; voice: SpeechSynthesisVoice | null; rate: number }[];
let voicesChanged: (() => void) | null;
let voiceList: SpeechSynthesisVoice[];

vi.mock('@/lib/speech', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/lib/speech')>();

    return { ...actual, getSpeech: () => engine };
});

const makeVoice = (name: string, lang: string): SpeechSynthesisVoice => ({ name, lang, default: false, localService: true, voiceURI: name });

function setup(voices: SpeechSynthesisVoice[], supported = true) {
    spoken = [];
    voicesChanged = null;
    voiceList = voices;

    const synth = {
        getVoices: () => voiceList,
        speak: (utterance: { text: string; voice: SpeechSynthesisVoice | null; rate: number; onend: (() => void) | null }) => {
            spoken.push(utterance);
            queueMicrotask(() => utterance.onend?.());
        },
        cancel: () => {},
        resume: () => {},
        addEventListener: (_: string, listener: () => void) => {
            voicesChanged = listener;
        },
        removeEventListener: () => {},
    } as unknown as SpeechSynthesis;

    engine = createSpeechEngine({
        synth: supported ? synth : null,
        createUtterance: (text) =>
            ({ text, lang: '', voice: null, rate: 1, pitch: 1, volume: 1, onend: null, onerror: null }) as unknown as SpeechSynthesisUtterance,
        voiceLoadTimeoutMs: 100,
    });
}

function Harness({ initial = DEFAULT_VOICE_SETTINGS, onChange }: { initial?: VoiceSettings; onChange?: (value: VoiceSettings) => void }) {
    // Dùng state thật để select đổi giá trị như trên màn hình.
    const [value, setValue] = useState(initial);

    return (
        <VoicePicker
            value={value}
            onChange={(next) => {
                setValue(next);
                onChange?.(next);
            }}
        />
    );
}

afterEach(() => {
    vi.useRealTimers();
});

beforeEach(() => {
    setup([makeVoice('Google UK English Female', 'en-GB'), makeVoice('Google UK English Male', 'en-GB'), makeVoice('Microsoft Zira', 'en-US')]);
});

describe('VoicePicker', () => {
    it('có ba <select> thật với đủ lựa chọn: Giọng, Kiểu giọng, Tốc độ đọc', () => {
        render(<Harness />);

        const accent = screen.getByLabelText('Giọng');
        const gender = screen.getByLabelText('Kiểu giọng');
        const rate = screen.getByLabelText('Tốc độ đọc');

        for (const select of [accent, gender, rate]) expect(select.tagName).toBe('SELECT');
        expect(Array.from(accent.querySelectorAll('option')).map((o) => o.textContent)).toEqual(['Anh–Anh', 'Anh–Mỹ']);
        expect(Array.from(gender.querySelectorAll('option')).map((o) => o.textContent)).toEqual(['Nữ', 'Nam']);
        expect(Array.from(rate.querySelectorAll('option')).map((o) => o.textContent)).toEqual(['Chậm', 'Vừa', 'Thường']);
    });

    it('đổi lựa chọn gọi onChange với giá trị mới, giữ nguyên các trường khác', async () => {
        const onChange = vi.fn();
        render(<Harness onChange={onChange} />);

        await userEvent.selectOptions(screen.getByLabelText('Giọng'), 'en-US');
        expect(onChange).toHaveBeenLastCalledWith({ accent: 'en-US', gender: 'female', rate: 'slow' });

        await userEvent.selectOptions(screen.getByLabelText('Kiểu giọng'), 'male');
        await userEvent.selectOptions(screen.getByLabelText('Tốc độ đọc'), 'normal');
        expect(onChange).toHaveBeenLastCalledWith({ accent: 'en-US', gender: 'male', rate: 'normal' });
    });

    it('Nghe thử đọc từ mẫu bằng đúng giọng và tốc độ đã chọn', async () => {
        render(<Harness initial={{ accent: 'en-GB', gender: 'male', rate: 'normal' }} />);

        await userEvent.click(screen.getByRole('button', { name: 'Nghe thử' }));

        expect(spoken).toHaveLength(1);
        expect(spoken[0].text).toBe('cat');
        expect(spoken[0].voice?.name).toBe('Google UK English Male');
        expect(spoken[0].rate).toBe(1);
    });

    it('máy không có giọng tiếng Anh: hiện thông báo tiếng Việt, không treo', async () => {
        vi.useFakeTimers();
        setup([makeVoice('Google Tiếng Việt', 'vi-VN')]);
        render(<Harness />);

        await act(async () => {
            vi.advanceTimersByTime(200);
        });
        vi.useRealTimers();

        expect(screen.getByRole('status')).toHaveTextContent('Máy này chưa có giọng đọc tiếng Anh');
        // Nút vẫn bấm được và bấm không ném lỗi.
        await userEvent.click(screen.getByRole('button', { name: 'Nghe thử' }));
    });

    it('trình duyệt không hỗ trợ: thông báo và nút Nghe thử bị khóa', () => {
        setup([], false);
        render(<Harness />);

        expect(screen.getByRole('status')).toHaveTextContent('Trình duyệt này không đọc được tiếng Anh');
        expect(screen.getByRole('button', { name: 'Nghe thử' })).toBeDisabled();
    });

    it('máy không có giọng nam: báo đang dùng giọng gần nhất', () => {
        setup([makeVoice('Google UK English Female', 'en-GB')]);
        render(<Harness initial={{ accent: 'en-GB', gender: 'male', rate: 'slow' }} />);

        expect(screen.getByRole('status')).toHaveTextContent('chưa có giọng nam');
    });

    it('giọng nạp chậm: đang tìm giọng rồi hết khi voiceschanged', async () => {
        setup([]);
        render(<Harness />);
        expect(screen.getByText('Đang tìm giọng đọc trên máy…')).toBeInTheDocument();

        await act(async () => {
            voiceList = [makeVoice('Google UK English Female', 'en-GB')];
            voicesChanged?.();
        });

        expect(screen.queryByText('Đang tìm giọng đọc trên máy…')).not.toBeInTheDocument();
    });
});
