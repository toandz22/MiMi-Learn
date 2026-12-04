<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Play\BuildDemoPlayPayload;
use App\Actions\Play\BuildPlayPage;
use Illuminate\Http\Response;

/** "Xem bé chơi thử" (A1, P1.12): màn chơi mẫu công khai. Cùng khung chạy của bé, chế độ xem thử: không bé, không endpoint, không ghi kết quả. */
class DemoPlayController extends Controller
{
    public function __invoke(BuildPlayPage $page, BuildDemoPlayPayload $demo): Response
    {
        return PlayController::render($page->forPreview($demo->handle(), ['accent' => 'en-GB', 'gender' => 'female', 'rate' => 'normal']));
    }
}
