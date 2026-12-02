<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Words\ListWords;
use App\Enums\AgeBand;
use App\Http\Requests\Words\ListWordsRequest;
use App\Models\Topic;
use App\Models\Unit;
use App\Models\Word;
use App\Support\Words\WordPresenter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/** C1 (ngân hàng từ vựng) và C2 (chi tiết từ). Cô chỉ thấy kho chung đã duyệt và từ riêng của mình. */
class WordController extends Controller
{
    /** C1 */
    public function index(ListWordsRequest $request, ListWords $listWords, WordPresenter $presenter): Response
    {
        $user = $request->user();
        $words = $listWords($user, $request->validated());

        return Inertia::render('words/index', [
            'words' => [
                'data' => $words->getCollection()->map(fn (Word $word): array => $presenter->card($word, $user))->values(),
                'meta' => [
                    'current_page' => $words->currentPage(),
                    'last_page' => $words->lastPage(),
                    'per_page' => $words->perPage(),
                    'total' => $words->total(),
                ],
            ],
            'filters' => [
                'q' => (string) $request->validated('q', ''),
                'topic' => (string) $request->validated('topic', ''),
                'age' => (string) $request->validated('age', ''),
                'unit' => (string) $request->validated('unit', ''),
                'source' => (string) $request->validated('source', 'all'),
            ],
            'options' => [
                'topics' => Topic::query()->orderBy('sort_order')->orderBy('name_vi')->get(['id', 'name_vi'])
                    ->map(fn (Topic $t): array => ['value' => (string) $t->getKey(), 'label' => $t->name_vi])->values(),
                'units' => Unit::query()
                    ->where(fn ($q) => $q->whereNull('owner_id')->orWhere('owner_id', $user->getKey()))
                    ->orderBy('curriculum')->orderBy('sort_order')->orderBy('name')->get(['id', 'curriculum', 'name'])
                    ->map(fn (Unit $u): array => [
                        'value' => (string) $u->getKey(),
                        'label' => filled($u->curriculum) ? "{$u->curriculum}: {$u->name}" : $u->name,
                    ])->values(),
                'ages' => array_map(fn (AgeBand $band): string => $band->value, AgeBand::cases()),
            ],
            // Giọng nghe mặc định cho thẻ từ: giọng mặc định của cô (cài ở H1), Anh–Anh nếu chưa chọn.
            'defaultAccent' => $user->default_accent?->value ?? 'en-GB',
        ]);
    }

    /** C2 */
    public function show(Request $request, Word $word, WordPresenter $presenter): Response
    {
        Gate::authorize('view', $word);

        $word->load(['topic', 'unit', 'media.license']);

        return Inertia::render('words/show', [
            'word' => $presenter->detail($word, $request->user()),
            'defaultAccent' => $request->user()->default_accent?->value ?? 'en-GB',
        ]);
    }
}
