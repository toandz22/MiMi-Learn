import '../../css/app.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { GameShell } from './components/game-shell';
import { createAnswerSync, createFetchSender } from './lib/answer-sync';
import { configureAudioReporter } from './lib/report-audio';
import { safeStorage } from './lib/settings';
import { type PlayPayload } from './types';

/**
 * Điểm vào của màn chơi `/play/{token}` (P1.07). Bundle riêng: không Inertia, không Ziggy, không thư viện giao diện của
 * trang cô giáo, không script bên thứ ba. Dữ liệu bài nằm trong <script id="play-data"> do máy chủ nhúng.
 */
function boot() {
    const root = document.getElementById('play-root');
    const raw = document.getElementById('play-data')?.textContent;
    if (!root || !raw) return;

    const payload = JSON.parse(raw) as PlayPayload;
    configureAudioReporter(payload.eventsEndpoint);
    const sync = payload.mode === 'play' ? createAnswerSync({ send: createFetchSender(), storage: safeStorage() }) : null;
    // Lần mở trước còn kết quả chưa gửi được (tắt trang lúc mất mạng) thì gửi bù ngay.
    sync?.resume();

    createRoot(root).render(
        <StrictMode>
            <GameShell payload={payload} sync={sync} />
        </StrictMode>,
    );
}

boot();
