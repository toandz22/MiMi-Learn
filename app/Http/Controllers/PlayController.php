<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Events\RecordEvent;
use App\Actions\Play\BuildPlayPage;
use App\Enums\EventName;
use App\Models\Assignment;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\RateLimiter;

/**
 * Màn chơi của bé và phụ huynh: `/play/{token}`. Không đăng nhập; token ngẫu nhiên, có hạn, thu hồi được.
 * Mọi lỗi token (sai, hết hạn, đã thu hồi, sai khuôn dạng) cùng trả MỘT trang "Link này đã hết hạn" (F2, status 404):
 * không lộ token có tồn tại hay không. F2 có Mimi ngủ và bản laptop (P1.12).
 */
class PlayController extends Controller
{
    /** Khóa session lưu bé đã chọn cho một lần giao bài (PlayStudentController ghi khi phụ huynh bấm `Đưa cho con` ở F1). */
    public static function studentSessionKey(Assignment $assignment): string
    {
        return 'play.student.'.$assignment->id;
    }

    public function show(Request $request, string $token, BuildPlayPage $page, RecordEvent $events): Response
    {
        $assignment = Assignment::query()->active()->where('token', $token)->with(['snapshot', 'classroom'])->first();
        if ($assignment === null) {
            $this->countMiss($request);
            abort(404);
        }

        // Đo lường (P1.15): mỗi lần tải trang tính một lượt mở link. Không ghi tên bé, token hay IP.
        $events->handle(EventName::LinkOpened, $assignment);

        $student = Student::query()
            ->whereKey($request->session()->get(self::studentSessionKey($assignment)))
            ->where('classroom_id', $assignment->classroom_id)
            ->whereNull('archived_at')
            ->first();

        return $this->render($page->forAssignment($assignment, $student), [
            // Thẻ xem trước link trong Zalo: tên bài và lời mời chung, KHÔNG có tên bé, tên lớp hay tên cô.
            'title' => __('assignments.og.title', ['title' => (string) ($assignment->snapshot->payload['title'] ?? '')]),
            'description' => __('assignments.og.description'),
            'image' => asset('og/play.png'),
        ]);
    }

    /** Trang báo lỗi chung (F2) cho mọi lỗi token. Không chứa token, không cho lập chỉ mục, không lưu cache. */
    public static function unavailable(): Response
    {
        return static::withPrivateHeaders(response()->view('play-unavailable', [], 404));
    }

    /**
     * Mỗi lần mở link sai/hết hạn/thu hồi tính một lượt "trượt" theo IP. Vượt hạn mức thì chặn 429 trong phần còn lại của phút.
     * Chặn việc dò token: giới hạn `throttle:play` tính theo (IP, token) nên đổi token mỗi lần thì không bị chặn.
     */
    private function countMiss(Request $request): void
    {
        $key = 'play-miss:'.$request->ip();
        $max = (int) config('mimi.assignments.miss_limit');

        abort_if(RateLimiter::tooManyAttempts($key, $max), 429);
        RateLimiter::hit($key, 60);
    }

    /**
     * @param  array<string, mixed>  $props
     * @param  array{title: string, description: string, image: string}|null  $og  thẻ Open Graph (chỉ link giao bài thật)
     */
    public static function render(array $props, ?array $og = null): Response
    {
        return static::withPrivateHeaders(response()->view('play', ['props' => $props, 'og' => $og]));
    }

    /** Token nằm trong URL: không để rò qua Referer, không lưu cache, không cho công cụ tìm kiếm lập chỉ mục. */
    private static function withPrivateHeaders(Response $response): Response
    {
        return $response
            ->header('Referrer-Policy', 'no-referrer')
            ->header('Cache-Control', 'no-store, private')
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }
}
