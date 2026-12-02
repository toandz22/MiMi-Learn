<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Play\BuildPlayPage;
use App\Models\Assignment;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Màn chơi của bé và phụ huynh: `/play/{token}`. Không đăng nhập; token ngẫu nhiên, có hạn, thu hồi được.
 * Mọi lỗi token (sai, hết hạn, đã thu hồi) cùng trả 404 để không lộ nguyên nhân (F2 hoàn thiện ở P1.12).
 */
class PlayController extends Controller
{
    /** Khóa session lưu bé đã chọn cho một lần giao bài; P1.12 (F1: chọn tên bé) sẽ ghi khóa này. */
    public static function studentSessionKey(Assignment $assignment): string
    {
        return 'play.student.'.$assignment->id;
    }

    public function show(Request $request, string $token, BuildPlayPage $page): Response
    {
        $assignment = Assignment::query()->active()->where('token', $token)->with('snapshot')->first();
        abort_if($assignment === null, 404);

        $student = Student::query()
            ->whereKey($request->session()->get(self::studentSessionKey($assignment)))
            ->where('classroom_id', $assignment->classroom_id)
            ->whereNull('archived_at')
            ->first();

        return $this->render($page->forAssignment($assignment, $student));
    }

    /**
     * @param  array<string, mixed>  $props
     */
    public static function render(array $props): Response
    {
        return response()
            ->view('play', ['props' => $props])
            // Token nằm trong URL: không để rò qua Referer, không lưu cache, không cho công cụ tìm kiếm lập chỉ mục.
            ->header('Referrer-Policy', 'no-referrer')
            ->header('Cache-Control', 'no-store, private')
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }
}
