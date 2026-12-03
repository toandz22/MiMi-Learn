<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Play\SaveStudentStyle;
use App\Http\Requests\Play\SavePlayStyleRequest;
use App\Models\Assignment;
use Illuminate\Http\JsonResponse;

/** Nhớ style bé chọn (P1.10, F3b). Token sai/hết hạn/thu hồi cùng trả 404 như mọi route của màn chơi. */
class PlayStyleController extends Controller
{
    public function save(SavePlayStyleRequest $request, string $token, SaveStudentStyle $save): JsonResponse
    {
        $assignment = Assignment::query()->active()->where('token', $token)->with('snapshot')->first();
        abort_if($assignment === null, 404);

        $style = $save->handle($assignment, (int) $request->validated('student_id'), (string) $request->validated('style'));

        return response()->json(['style' => $style]);
    }
}
