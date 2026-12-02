<?php

declare(strict_types=1);

namespace App\Actions\Classrooms;

/**
 * Quy tắc cho tên gọi của bé (CLAUDE.md, mục "Bảo mật dữ liệu trẻ em").
 * Chỉ nhận tên gọi/biệt danh hoặc mã: chặn dòng giống số điện thoại hoặc ngày sinh, và dòng quá dài
 * (dễ là họ tên đầy đủ hoặc câu dài). Bản TypeScript tương ứng để xem trước nằm ở resources/js/lib/roster.ts;
 * server luôn là nơi quyết định.
 */
final class StudentName
{
    public const MAX_LENGTH = 30;

    public const PROBLEM_TOO_LONG = 'too_long';

    public const PROBLEM_PHONE = 'phone';

    public const PROBLEM_BIRTHDAY = 'birthday';

    /** Từ 7 chữ số trở lên trong một tên là số điện thoại, mã số lạ hoặc ngày sinh viết liền (05032019). */
    private const MAX_DIGITS = 6;

    /** 5/3/2019, 05-03-19, 2019-03-05, 5.3.2019 (ngày/tháng/năm, năm/tháng/ngày). */
    private const DATE_PATTERN = '/(?<!\d)(\d{1,2}\s*[\/.\-]\s*\d{1,2}\s*[\/.\-]\s*\d{2,4}|\d{4}\s*[\/.\-]\s*\d{1,2}\s*[\/.\-]\s*\d{1,2})(?!\d)/u';

    /** Bỏ khoảng trắng thừa ở đầu, cuối và giữa tên. */
    public static function clean(string $name): string
    {
        return trim((string) preg_replace('/\s+/u', ' ', $name));
    }

    /**
     * @return string|null mã lỗi (PROBLEM_*) hoặc null nếu tên hợp lệ.
     */
    public static function problem(string $name): ?string
    {
        if (preg_match(self::DATE_PATTERN, $name) === 1) {
            return self::PROBLEM_BIRTHDAY;
        }

        if (preg_match_all('/\d/', $name) > self::MAX_DIGITS) {
            return self::PROBLEM_PHONE;
        }

        if (mb_strlen($name) > self::MAX_LENGTH) {
            return self::PROBLEM_TOO_LONG;
        }

        return null;
    }
}
