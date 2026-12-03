<?php

declare(strict_types=1);

namespace App\Http\Controllers\Dev;

use App\Actions\Play\BuildPlayPage;
use App\Actions\Play\CreateDemoPlayAssignment;
use App\Enums\VisualStyle;
use App\Http\Controllers\Controller;
use App\Http\Controllers\PlayController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Trang thử khung chạy trò chơi (P1.07), CHỈ môi trường local. Dựng sẵn một bài demo từ từ vựng đã seed,
 * chọn sẵn một bé demo (việc chọn tên bé thật là P1.12) rồi chuyển tới /play/{token}.
 * `?preview=1`: xem thử như D7, không có bé và không ghi attempt. `?games=N1,M6`: chỉ các trò đó (mặc định cả năm).
 * `?style=forest`: đặt sẵn style bé demo đã chọn. Link chuyển tiếp là `/play/{token}` nên `?games` chỉ chọn bài demo, không nằm trong link bé.
 */
class DevPlayController extends Controller
{
    public function __invoke(Request $request, CreateDemoPlayAssignment $demo, BuildPlayPage $page): Response|RedirectResponse
    {
        abort_unless(app()->environment('local'), 404);

        // `?games=M1,M6`: chỉ chơi các trò này (thử từng trò, Playwright); bỏ trống = cả năm trò.
        $games = $request->filled('games') ? array_filter(explode(',', (string) $request->query('games'))) : null;
        $result = $demo->handle($games);

        if ($request->boolean('preview')) {
            return PlayController::render($page->forPreview($result['assignment']->snapshot->payload, [
                'accent' => $result['assignment']->accent->value,
                'gender' => $result['assignment']->voice_gender->value,
                'rate' => $result['assignment']->speech_rate->value,
            ]));
        }

        // `?style=mimi|forest`: đặt sẵn style bé demo đã chọn (thử "nhớ theo tên bé"); bỏ trống = giữ nguyên.
        $style = VisualStyle::tryFrom((string) $request->query('style', ''));
        if ($style !== null) {
            $result['student']->update(['preferred_style' => $style->value]);
        }

        $request->session()->put(PlayController::studentSessionKey($result['assignment']), $result['student']->id);

        return redirect()->route('play.show', ['token' => $result['assignment']->token]);
    }
}
