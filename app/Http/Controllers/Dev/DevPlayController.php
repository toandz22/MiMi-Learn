<?php

declare(strict_types=1);

namespace App\Http\Controllers\Dev;

use App\Actions\Play\BuildPlayPage;
use App\Actions\Play\CreateDemoPlayAssignment;
use App\Http\Controllers\Controller;
use App\Http\Controllers\PlayController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Trang thử khung chạy trò chơi (P1.07), CHỈ môi trường local. Dựng sẵn một bài demo từ từ vựng đã seed,
 * chọn sẵn một bé demo (việc chọn tên bé thật là P1.12) rồi chuyển tới /play/{token}.
 * `?preview=1`: xem thử như D7, không có bé và không ghi attempt.
 */
class DevPlayController extends Controller
{
    public function __invoke(Request $request, CreateDemoPlayAssignment $demo, BuildPlayPage $page): Response|RedirectResponse
    {
        abort_unless(app()->environment('local'), 404);

        $result = $demo->handle();

        if ($request->boolean('preview')) {
            return PlayController::render($page->forPreview($result['assignment']->snapshot->payload, [
                'accent' => $result['assignment']->accent->value,
                'gender' => $result['assignment']->voice_gender->value,
                'rate' => $result['assignment']->speech_rate->value,
            ]));
        }

        $request->session()->put(PlayController::studentSessionKey($result['assignment']), $result['student']->id);

        return redirect()->route('play.show', ['token' => $result['assignment']->token]);
    }
}
