<?php

declare(strict_types=1);

namespace App\Actions\Classrooms;

use App\Models\Classroom;
use App\Models\Student;
use Illuminate\Support\Facades\DB;

/**
 * Thêm bé vào lớp từ danh sách tên đã kiểm hợp lệ.
 * - Mã bé tự sinh A01, A02… (số lớn nhất đã có + 1; không dùng lại mã của bé đã xóa nếu bé đó không phải bé cuối).
 * - Tên trùng với bé đã có trong lớp (không phân biệt hoa thường) thì tự thêm mã: "Bin (A03)".
 */
final class AddStudents
{
    /** Số bé tối đa mỗi lớp (docs/screens/b-tong-quan-va-lop.md, B4). */
    public const MAX_PER_CLASS = 60;

    /**
     * @param  list<string>  $names  đã làm sạch bằng StudentName::clean
     * @return list<Student>
     */
    public function __invoke(Classroom $classroom, array $names): array
    {
        return DB::transaction(function () use ($classroom, $names): array {
            // Khóa dòng lớp để hai lần lưu cùng lúc không sinh trùng mã.
            Classroom::query()->whereKey($classroom->getKey())->lockForUpdate()->first();

            $existing = $classroom->students()->get(['display_name', 'code']);
            $taken = $existing->map(fn (Student $s): string => self::key($s->display_name))->flip()->all();
            $next = $this->nextNumber($existing->pluck('code')->all());

            $created = [];

            foreach ($names as $name) {
                $code = self::formatCode($next++);
                $display = isset($taken[self::key($name)]) ? "{$name} ({$code})" : $name;
                $taken[self::key($display)] = true;

                $created[] = $classroom->students()->create(['display_name' => $display, 'code' => $code]);
            }

            return $created;
        });
    }

    /** Tên đã có trong lớp (trừ bé `$ignore`) thì thêm mã vào cuối; dùng khi đổi tên bé. */
    public static function uniqueName(Classroom $classroom, string $name, ?Student $ignore, ?string $code): string
    {
        $exists = $classroom->students()
            ->when($ignore !== null, fn ($q) => $q->whereKeyNot($ignore->getKey()))
            ->get(['display_name'])
            ->contains(fn (Student $s): bool => self::key($s->display_name) === self::key($name));

        return $exists && $code !== null ? "{$name} ({$code})" : $name;
    }

    public static function formatCode(int $number): string
    {
        return 'A'.str_pad((string) $number, 2, '0', STR_PAD_LEFT);
    }

    /** @param list<string|null> $codes */
    private function nextNumber(array $codes): int
    {
        $max = 0;

        foreach ($codes as $code) {
            if (is_string($code) && preg_match('/^A(\d+)$/', $code, $m) === 1) {
                $max = max($max, (int) $m[1]);
            }
        }

        return $max + 1;
    }

    private static function key(string $name): string
    {
        return mb_strtolower(StudentName::clean($name));
    }
}
