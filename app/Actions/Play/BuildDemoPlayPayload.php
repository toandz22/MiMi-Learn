<?php

declare(strict_types=1);

namespace App\Actions\Play;

/**
 * Bài mẫu cho nút `Xem bé chơi thử` ở trang giới thiệu (P1.12). Nằm hẳn trong code: không cần tài khoản, lớp, bé hay dữ liệu thật,
 * và không đụng DB. Chạy ở chế độ xem thử (BuildPlayPage::forPreview) nên KHÔNG ghi kết quả.
 * Hình là emoji vẽ sẵn thành ảnh SVG nhúng trong gói (không phải ảnh vào kho từ vựng nên không cần giấy phép riêng).
 */
class BuildDemoPlayPayload
{
    /** Từ mẫu: [id, từ, phiên âm, nghĩa, emoji, màu nền]. */
    private const WORDS = [
        [1, 'fish', '/fɪʃ/', 'con cá', '🐟', 200],
        [2, 'cat', '/kæt/', 'con mèo', '🐱', 35],
        [3, 'dog', '/dɒɡ/', 'con chó', '🐶', 28],
        [4, 'bird', '/bɜːd/', 'con chim', '🐦', 150],
        [5, 'rabbit', '/ˈræbɪt/', 'con thỏ', '🐰', 330],
        [6, 'frog', '/frɒɡ/', 'con ếch', '🐸', 110],
        [7, 'tiger', '/ˈtaɪɡə/', 'con hổ', '🐯', 45],
        [8, 'elephant', '/ˈelɪfənt/', 'con voi', '🐘', 215],
    ];

    /**
     * @return array<string, mixed> payload cùng khuôn với bản chụp bài (xem docs/schema.md)
     */
    public function handle(): array
    {
        return [
            'title' => 'Con vật quanh em',
            'games' => ['N2', 'N1', 'M1', 'M6', 'L1'],
            'settings' => ['shuffle_questions' => false, 'shuffle_options' => true, 'sound' => true],
            'visual_style' => 'mimi',
            'allowed_styles' => ['mimi', 'forest'],
            'kid_can_pick_style' => true,
            'words' => array_map(fn (array $row): array => [
                'id' => $row[0],
                'headword' => $row[1],
                'ipa' => $row[2],
                'meaning_vi' => $row[3],
                'image_url' => $this->image($row[4], $row[5]),
            ], self::WORDS),
        ];
    }

    private function image(string $emoji, int $hue): string
    {
        $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="hsl('.$hue.',75%,86%)"/>'
            .'<text x="60" y="82" font-size="64" text-anchor="middle">'.$emoji.'</text></svg>';

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }
}
