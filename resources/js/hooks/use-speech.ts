import { useSyncExternalStore } from 'react';

import { getSpeech, serverSpeechState, type SpeechEngine, type SpeechState } from '@/lib/speech';

/** Trạng thái giọng đọc của máy (đang nạp, sẵn sàng, không có giọng, không hỗ trợ) và engine dùng chung. */
export function useSpeech(): SpeechState & { engine: SpeechEngine } {
    const engine = getSpeech();
    const state = useSyncExternalStore(engine.subscribe, engine.getState, () => serverSpeechState);

    return { ...state, engine };
}
