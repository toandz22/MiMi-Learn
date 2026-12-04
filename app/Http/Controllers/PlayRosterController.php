<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Play\BuildPlayPage;
use App\Models\Assignment;
use Illuminate\Http\JsonResponse;

/**
 * F1 (P1.12): tên lớp và danh sách bé để phụ huynh chọn tên con. Lấy riêng thay vì nhúng vào HTML của trang chơi:
 * HTML đó bị Zalo và các bộ xem trước link đọc, còn danh sách tên chỉ nên đến máy người đã mở link và đang ở màn F1.
 * Chỉ id nội bộ và tên gọi; không họ tên, không mã bé. Không lưu cache.
 */
class PlayRosterController extends Controller
{
    public function __invoke(string $token, BuildPlayPage $page): JsonResponse
    {
        $assignment = Assignment::query()->active()->where('token', $token)->with('classroom')->first();
        abort_if($assignment === null, 404);

        return response()->json([
            'classroomName' => $assignment->classroom->name,
            'students' => $page->roster($assignment),
        ])->header('Cache-Control', 'no-store, private');
    }
}
