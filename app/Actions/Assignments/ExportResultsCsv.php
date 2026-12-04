<?php

declare(strict_types=1);

namespace App\Actions\Assignments;

use App\Models\Assignment;

/**
 * `Tải kết quả` (E4): CSV mỗi bé một dòng, mở được bằng Excel (UTF-8 có BOM, dấu phẩy).
 * Chỉ có TÊN GỌI của bé và số liệu bài; không có id, link, token hay dữ liệu nào khác (CLAUDE.md: bảo mật dữ liệu trẻ em).
 */
class ExportResultsCsv
{
    public function __construct(private readonly BuildAssignmentResults $results) {}

    /**
     * @return list<list<string|int>> dòng đầu là tiêu đề cột
     */
    public function rows(Assignment $assignment): array
    {
        $rows = [[
            __('assignments.csv.student'),
            __('assignments.csv.status'),
            __('assignments.csv.attempts'),
            __('assignments.csv.score'),
            __('assignments.csv.total'),
            __('assignments.csv.percent'),
            __('assignments.csv.duration'),
        ]];

        foreach ($this->results->handle($assignment)['students'] as $student) {
            $done = $student['status'] === 'submitted';
            $total = (int) $student['total'];
            $rows[] = [
                self::safe($student['name']),
                __('assignments.csv.status_'.$student['status']),
                $student['attemptsCount'],
                $done ? (int) $student['score'] : '',
                $done ? $total : '',
                $done && $total > 0 ? (int) round((int) $student['score'] / $total * 100) : '',
                $done ? self::duration((int) $student['durationSec']) : '',
            ];
        }

        return $rows;
    }

    /** @param  list<list<string|int>>  $rows */
    public function write(array $rows, mixed $handle): void
    {
        fwrite($handle, "\u{FEFF}");
        foreach ($rows as $row) {
            fputcsv($handle, $row, ',', '"', '\\');
        }
    }

    /** Chống "CSV injection": ô bắt đầu bằng = + - @ bị Excel hiểu là công thức; thêm dấu ' phía trước. */
    private static function safe(string $value): string
    {
        return preg_match('/^[=+\-@\t\r]/', $value) === 1 ? "'".$value : $value;
    }

    private static function duration(int $seconds): string
    {
        return sprintf('%d:%02d', intdiv($seconds, 60), $seconds % 60);
    }
}
