<?php

declare(strict_types=1);

namespace App\Actions\Classrooms;

/**
 * Tách danh sách bé (mỗi dòng một bé) thành các tên đã làm sạch.
 * Dòng trống bị bỏ. Số dòng trong lỗi là số dòng gốc cô nhìn thấy (tính cả dòng trống).
 */
final class ParseStudentRoster
{
    /**
     * @return array{names: list<string>, problems: list<array{line: int, problem: string}>}
     */
    public function __invoke(string $text): array
    {
        $names = [];
        $problems = [];

        foreach (preg_split('/\R/u', $text) ?: [] as $index => $raw) {
            $name = StudentName::clean($raw);

            if ($name === '') {
                continue;
            }

            $problem = StudentName::problem($name);

            if ($problem !== null) {
                $problems[] = ['line' => $index + 1, 'problem' => $problem];

                continue;
            }

            $names[] = $name;
        }

        return ['names' => $names, 'problems' => $problems];
    }
}
