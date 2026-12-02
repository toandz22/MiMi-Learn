import { Head } from '@inertiajs/react';
import { useState } from 'react';

import { Badge, Button, Card, CardDescription, CardTitle } from '@/components/mimi';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { VoicePicker } from '@/components/speech/voice-picker';
import { useSpeech } from '@/hooks/use-speech';
import { ACCENTS, DEFAULT_VOICE_SETTINGS, GENDERS, guessGender, type SpeakResult, type VoiceSettings } from '@/lib/speech';
import { getSpeechNotice } from '@/lib/speech/notice';

/*
 * Trang thử giọng đọc (P1.06). Chỉ hiện ở môi trường local (xem routes/web.php). Dành cho người làm sản phẩm:
 * chữ demo viết thẳng ở đây, không phải màn nghiệp vụ.
 */

const sampleWords = ['cat', 'butterfly'];

export default function DevSpeech() {
    const { status, voices, engine } = useSpeech();
    const [settings, setSettings] = useState<VoiceSettings>(DEFAULT_VOICE_SETTINGS);
    const [log, setLog] = useState<string[]>([]);

    function record(text: string, result: SpeakResult) {
        setLog((entries) => [`${new Date().toLocaleTimeString()} · ${text} → ${result}`, ...entries].slice(0, 8));
    }

    async function say(text: string, slow: boolean) {
        const result = slow ? await engine.speakSlow(text, settings) : await engine.speak(text, settings);
        record(`${slow ? 'speakSlow' : 'speak'}("${text}")`, result);
    }

    const pick = engine.select(settings);
    const notice = getSpeechNotice({ state: { status }, match: pick.match, settings });

    return (
        <>
            <Head title="Thử giọng đọc" />
            <div className="bg-mimi-page text-mimi-text min-h-dvh">
                <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
                    <header className="flex flex-wrap items-center gap-3">
                        <h1 className="text-[28px] leading-tight font-extrabold">Thử giọng đọc (P1.06)</h1>
                        <Badge tone="star">Chỉ local</Badge>
                        <Badge tone={status === 'ready' ? 'teal' : status === 'loading' ? 'neutral' : 'wrong'}>Trạng thái: {status}</Badge>
                    </header>

                    <Card>
                        <CardTitle>Chọn giọng và nghe thử</CardTitle>
                        <CardDescription>
                            Đổi giọng, kiểu giọng, tốc độ rồi bấm các nút bên dưới. Cài đặt có hiệu lực ngay ở lần đọc kế tiếp.
                        </CardDescription>
                        <VoicePicker value={settings} onChange={setSettings} className="mt-4" />
                    </Card>

                    <Card>
                        <CardTitle>Đọc thử từ mẫu</CardTitle>
                        <div className="mt-4 flex flex-wrap gap-3">
                            {sampleWords.map((word) => (
                                <div key={word} className="flex gap-2">
                                    <Button size="sm" onClick={() => say(word, false)}>
                                        speak “{word}”
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => say(word, true)}>
                                        speakSlow “{word}”
                                    </Button>
                                </div>
                            ))}
                            <Button size="sm" variant="outline" onClick={() => engine.cancel()}>
                                cancel()
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => engine.unlock()}>
                                unlock()
                            </Button>
                        </div>
                        <SpeechNotice message={notice} className="mt-4" />
                        <ul className="text-mimi-text-muted mt-4 space-y-1 text-sm" aria-label="Nhật ký">
                            {log.map((entry) => (
                                <li key={entry}>{entry}</li>
                            ))}
                        </ul>
                    </Card>

                    <Card>
                        <CardTitle>Giọng sẽ được chọn cho từng cặp</CardTitle>
                        <ul className="mt-3 space-y-1 text-sm">
                            {ACCENTS.flatMap((accent) =>
                                GENDERS.map((gender) => {
                                    const selected = engine.select({ accent, gender });

                                    return (
                                        <li key={`${accent}-${gender}`}>
                                            <strong>
                                                {accent} · {gender}
                                            </strong>
                                            : {selected.voice ? `${selected.voice.name} (${selected.voice.lang})` : 'không có giọng'} — khớp:{' '}
                                            {selected.match}
                                        </li>
                                    );
                                }),
                            )}
                        </ul>
                    </Card>

                    <Card>
                        <CardTitle>Giọng tìm thấy trên máy này ({voices.length})</CardTitle>
                        {voices.length === 0 ? (
                            <CardDescription>Chưa có giọng nào (hoặc trình duyệt chưa nạp xong).</CardDescription>
                        ) : (
                            <div className="mt-3 overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-mimi-pink-border border-b-2">
                                            <th className="py-2 pr-4">Tên</th>
                                            <th className="py-2 pr-4">Ngôn ngữ</th>
                                            <th className="py-2 pr-4">Đoán giới tính</th>
                                            <th className="py-2 pr-4">Chạy trên máy</th>
                                            <th className="py-2">Mặc định</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {voices.map((voice) => (
                                            <tr key={`${voice.voiceURI}-${voice.lang}`} className="border-mimi-pink-border border-b">
                                                <td className="py-2 pr-4">{voice.name}</td>
                                                <td className="py-2 pr-4">{voice.lang}</td>
                                                <td className="py-2 pr-4">{guessGender(voice)}</td>
                                                <td className="py-2 pr-4">{voice.localService ? 'có' : 'không'}</td>
                                                <td className="py-2">{voice.default ? 'có' : ''}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                </main>
            </div>
        </>
    );
}
