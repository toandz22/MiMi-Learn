<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

/** Trang "Sắp có" cho các mục thanh bên chưa làm (Bài của tôi, Ngân hàng từ vựng, Giao bài và kết quả). */
class ComingSoonController extends Controller
{
    public function __invoke(string $section): Response
    {
        return Inertia::render('coming-soon', ['section' => $section]);
    }
}
