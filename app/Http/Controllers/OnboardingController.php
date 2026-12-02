<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Onboarding\FinishOnboarding;
use App\Actions\Onboarding\SaveAgeBands;
use App\Enums\AgeBand;
use App\Http\Requests\Onboarding\SaveAgeBandsRequest;
use App\Http\Requests\Onboarding\StoreFirstClassroomRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * A5. Làm quen lần đầu 3 bước. Máy chủ giữ bước hiện tại để tải lại trang không mất chỗ:
 * - chưa lưu nhóm tuổi → bước 1; đã lưu nhưng chưa làm quen xong → bước 2;
 * - làm quen xong (bước 2 tạo lớp hoặc bỏ qua) → bước 3 ở `/onboarding/done`.
 * Cô đã làm quen thì /onboarding và các thao tác ghi đều chuyển về tổng quan.
 */
class OnboardingController extends Controller
{
    /** Bước 1 hoặc 2. */
    public function show(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user->hasOnboarded()) {
            return to_route('dashboard');
        }

        $saved = $user->preferred_age_bands ?? [];

        return Inertia::render('onboarding', [
            'step' => $saved === [] ? 1 : 2,
            'ageBands' => $this->ageBands(),
            // Chưa chọn lần nào thì bật sẵn 5–7 như canvas.
            'selectedAgeBands' => $saved === [] ? [AgeBand::Age5To7->value] : $saved,
        ]);
    }

    /** Bước 1 → 2. */
    public function saveAgeBands(SaveAgeBandsRequest $request, SaveAgeBands $save): RedirectResponse
    {
        if ($request->user()->hasOnboarded()) {
            return to_route('dashboard');
        }

        $save($request->user(), $request->validated('age_bands'));

        return to_route('onboarding.show');
    }

    /** Bước 2 → 3: tạo lớp đầu tiên. */
    public function storeClassroom(StoreFirstClassroomRequest $request, FinishOnboarding $finish): RedirectResponse
    {
        $user = $request->user();

        if ($user->hasOnboarded()) {
            return to_route('dashboard');
        }

        // Chưa chọn nhóm tuổi thì quay lại bước 1 (không tự đoán).
        if (($user->preferred_age_bands ?? []) === []) {
            return to_route('onboarding.show');
        }

        $finish($user, $request->validated('name'));

        return to_route('onboarding.done');
    }

    /** Bước 2 → 3: bỏ qua tạo lớp. */
    public function skipClassroom(Request $request, FinishOnboarding $finish): RedirectResponse
    {
        $user = $request->user();

        if ($user->hasOnboarded()) {
            return to_route('dashboard');
        }

        if (($user->preferred_age_bands ?? []) === []) {
            return to_route('onboarding.show');
        }

        $finish($user, null);

        return to_route('onboarding.done');
    }

    /** Bước 3. Nằm sau middleware `onboarded` nên chỉ cô đã làm quen xong mới thấy. */
    public function done(): Response
    {
        return Inertia::render('onboarding', [
            'step' => 3,
            'ageBands' => $this->ageBands(),
            'selectedAgeBands' => [],
        ]);
    }

    /** @return list<string> */
    private function ageBands(): array
    {
        return array_map(fn (AgeBand $band): string => $band->value, AgeBand::cases());
    }
}
