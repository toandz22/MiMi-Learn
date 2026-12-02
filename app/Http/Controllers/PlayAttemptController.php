<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Play\RecordAttempt;
use App\Http\Requests\Play\SavePlayAttemptRequest;
use App\Models\Assignment;
use Illuminate\Http\JsonResponse;

/** Ghi kết quả của bé (P1.07). Gửi lại bao nhiêu lần cũng được: xem RecordAttempt. */
class PlayAttemptController extends Controller
{
    public function save(SavePlayAttemptRequest $request, string $token, string $key, RecordAttempt $record): JsonResponse
    {
        $assignment = Assignment::query()->active()->where('token', $token)->with('snapshot')->first();
        abort_if($assignment === null, 404);

        $attempt = $record->handle($assignment, $request->validated());

        // Không trả đáp án đúng hay bất cứ dữ liệu nào của bé khác.
        return response()->json([
            'finished' => $attempt->finished_at !== null,
            'score' => $attempt->score,
            'total' => $attempt->total,
        ]);
    }
}
