<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Play\BuildParentResults;
use App\Models\Assignment;
use Illuminate\Http\JsonResponse;

/**
 * F9 (P1.12): kết quả của một lượt chơi cho phụ huynh. Chỉ trả khi cô bật "Cho phụ huynh xem kết quả" ở E1, và chỉ cho ai có
 * khóa lượt chơi (chuỗi ngẫu nhiên do máy bé sinh), nên một phụ huynh có link lớp không xem được kết quả của bé khác.
 * 202 = chưa nhận đủ kết quả (máy bé còn đang gửi): máy phụ huynh thử lại sau ít giây.
 */
class PlayResultsController extends Controller
{
    public function show(string $token, string $key, BuildParentResults $results): JsonResponse
    {
        $assignment = Assignment::query()->active()->where('token', $token)->with('snapshot')->first();
        abort_if($assignment === null || ! $assignment->show_results_to_parent, 404);

        $data = $results->handle($assignment, $key);
        if ($data === null) {
            return response()->json(['pending' => true], 202)->header('Cache-Control', 'no-store, private');
        }

        return response()->json($data)->header('Cache-Control', 'no-store, private');
    }
}
