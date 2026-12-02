<?php

declare(strict_types=1);

namespace App\Actions\Onboarding;

use App\Enums\AgeBand;
use App\Models\User;

/** A5 bước 1: lưu các nhóm tuổi cô thường dạy. Giữ đúng thứ tự 2–4, 5–7, 8–10 và bỏ trùng. */
final class SaveAgeBands
{
    /** @param list<string> $values giá trị của AgeBand, đã qua validate */
    public function __invoke(User $teacher, array $values): void
    {
        $bands = array_values(array_filter(
            AgeBand::cases(),
            fn (AgeBand $band): bool => in_array($band->value, $values, true),
        ));

        $teacher->forceFill([
            'preferred_age_bands' => array_map(fn (AgeBand $band): string => $band->value, $bands),
        ])->save();
    }
}
