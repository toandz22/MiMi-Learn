<?php

declare(strict_types=1);

namespace App\Actions\Play;

use App\Enums\ActivityStatus;
use App\Enums\WordStatus;
use App\Models\Activity;
use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Classroom;
use App\Models\Student;
use App\Models\Word;
use RuntimeException;

/**
 * Bài demo cho trang /dev/play (chỉ local). Dùng dữ liệu đã seed (DemoSeeder, WordSeeder);
 * chạy lại nhiều lần không tạo trùng. KHÔNG dùng ở production.
 */
class CreateDemoPlayAssignment
{
    private const TITLE = 'Bài demo khung chạy (P1.07)';

    private const WORD_COUNT = 8;

    /**
     * @return array{assignment: Assignment, student: Student}
     */
    public function handle(): array
    {
        $classroom = Classroom::query()->whereHas('students')->orderBy('id')->first();
        if ($classroom === null || ! Word::query()->exists()) {
            throw new RuntimeException('Chưa có dữ liệu demo. Chạy: php artisan migrate --seed');
        }

        $snapshot = ActivitySnapshot::query()->whereHas('activity', fn ($q) => $q->where('title', self::TITLE))->latest('id')->first()
            ?? $this->createSnapshot($classroom);

        $assignment = Assignment::query()->where('classroom_id', $classroom->id)->where('activity_snapshot_id', $snapshot->id)->first()
            ?? Assignment::query()->create(['activity_snapshot_id' => $snapshot->id, 'classroom_id' => $classroom->id]);
        // Link demo luôn còn dùng được dù đã chạy lâu.
        $assignment->forceFill(['revoked_at' => null, 'expires_at' => null])->save();

        return ['assignment' => $assignment->load('snapshot'), 'student' => $classroom->students()->whereNull('archived_at')->orderBy('id')->firstOrFail()];
    }

    private function createSnapshot(Classroom $classroom): ActivitySnapshot
    {
        $words = Word::query()->where('status', WordStatus::Approved)->orderBy('id')->limit(self::WORD_COUNT)->get();

        $activity = Activity::factory()->create([
            'owner_id' => $classroom->teacher_id,
            'title' => self::TITLE,
            'status' => ActivityStatus::Published,
            'games' => ['N1'],
        ]);

        return ActivitySnapshot::query()->create([
            'activity_id' => $activity->id,
            'version' => 1,
            'published_at' => now(),
            'payload' => [
                'title' => 'Con vật quanh em',
                'games' => ['N1'],
                'settings' => ['shuffle_questions' => false],
                'words' => $words->map(fn (Word $word): array => [
                    'id' => $word->id,
                    'headword' => $word->headword,
                    'ipa' => (string) $word->ipa_gb,
                    'meaning_vi' => $word->meaning_vi,
                    // Ảnh seed là một placeholder chung cho cả 100 từ nên không chơi được; dùng hình giả màu riêng cho từng từ.
                    'image_url' => $this->demoImage($word),
                ])->all(),
            ],
        ]);
    }

    /** Hình SVG giả (chấm màu + chữ cái đầu), mỗi từ một màu để bé phân biệt được trong bản demo. */
    private function demoImage(Word $word): string
    {
        $hue = ($word->id * 47) % 360;
        $letter = htmlspecialchars(mb_strtoupper(mb_substr($word->headword, 0, 1)), ENT_QUOTES);
        $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="hsl('.$hue.',70%,82%)"/>'
            .'<text x="60" y="80" font-size="64" font-weight="800" text-anchor="middle" fill="hsl('.$hue.',50%,25%)" font-family="sans-serif">'.$letter.'</text></svg>';

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }
}
