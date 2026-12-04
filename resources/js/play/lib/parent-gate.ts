/**
 * Cổng phụ huynh (F9): một phép cộng ngẫu nhiên mỗi lần, ba đáp án (canvas: 7 + 5 = ? với 10 / 12 / 14).
 * Chỉ để bé nhỏ không bấm nhầm vào kết quả; không phải bảo mật. Hàm thuần có `random` truyền vào để test.
 */
export type GateChallenge = { a: number; b: number; answer: number; options: number[] };

export function makeGate(random: () => number = Math.random): GateChallenge {
    const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
    // Hai số 3–9, tổng 7–18: đủ khó với bé chưa biết cộng, vẫn dễ với người lớn.
    const a = int(3, 9);
    const b = int(3, 9);
    const answer = a + b;

    // Hai đáp án sai gần đáp án (±1..4, khác nhau, không âm), như canvas (10, 12, 14).
    const wrong = new Set<number>();
    while (wrong.size < 2) {
        const candidate = answer + int(-4, 4);
        if (candidate !== answer && candidate > 0) wrong.add(candidate);
    }

    const options = [answer, ...wrong].sort((x, y) => x - y);

    return { a, b, answer, options };
}

/** "3:40" từ số giây (máy bé đo, không tính lúc mất mạng). */
export function formatDuration(totalSeconds: number): string {
    const seconds = Math.max(0, Math.round(totalSeconds));

    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
