<?php

declare(strict_types=1);

namespace App\Actions\Onboarding;

use App\Actions\Classrooms\CreateClassroom;
use App\Enums\AgeBand;
use App\Models\User;

/**
 * A5 bước 2 xong: tạo lớp đầu tiên (nếu cô không bỏ qua) rồi đánh dấu cô đã làm quen.
 * Lớp lấy nhóm tuổi đầu tiên cô chọn ở bước 1; danh sách bé để trống (thêm sau ở B3).
 */
final class FinishOnboarding
{
    public function __construct(private readonly CreateClassroom $createClassroom) {}

    public function __invoke(User $teacher, ?string $classroomName): void
    {
        if ($classroomName !== null) {
            $band = AgeBand::tryFrom((string) ($teacher->preferred_age_bands[0] ?? '')) ?? AgeBand::Age5To7;

            ($this->createClassroom)($teacher, $classroomName, $band, []);
        }

        $teacher->forceFill(['onboarded_at' => now()])->save();
    }
}
