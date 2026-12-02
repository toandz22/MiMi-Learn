import { createSpeechEngine, type SpeakOptions, type SpeakResult, type SpeechEngine, type SpeechState } from './engine';

export * from './engine';
export * from './types';
export * from './voices';

let instance: SpeechEngine | null = null;

/**
 * Engine dùng chung toàn trang. Tạo lười (lần gọi đầu) để không đụng `window` khi render phía máy chủ.
 * Dùng engine này cho mọi chỗ phát tiếng để hai câu không đọc chồng lên nhau.
 */
export function getSpeech(): SpeechEngine {
    if (!instance) {
        const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
        instance = createSpeechEngine({ synth });
    }

    return instance;
}

export const serverSpeechState: SpeechState = { status: 'loading', voices: [] };

export const speak = (text: string, options?: SpeakOptions): Promise<SpeakResult> => getSpeech().speak(text, options);
export const speakSlow = (text: string, options?: SpeakOptions): Promise<SpeakResult> => getSpeech().speakSlow(text, options);
export const unlockAudio = (): void => getSpeech().unlock();
export const cancelSpeech = (): void => getSpeech().cancel();
