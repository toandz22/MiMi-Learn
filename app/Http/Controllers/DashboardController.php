<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Dashboard\TeacherOverview;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** B1. Tổng quan của cô giáo. */
class DashboardController extends Controller
{
    public function __invoke(Request $request, TeacherOverview $overview): Response
    {
        return Inertia::render('dashboard', $overview($request->user()));
    }
}
