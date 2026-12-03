<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Words\DuplicateWordForTeacher;
use App\Actions\Words\ListWords;
use App\Actions\Words\SaveOwnWord;
use App\Enums\AgeBand;
use App\Enums\PartOfSpeech;
use App\Http\Requests\Words\ListWordsRequest;
use App\Http\Requests\Words\SaveWordRequest;
use App\Models\Topic;
use App\Models\Unit;
use App\Models\User;
use App\Models\Word;
use App\Support\Words\WordPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/** C1 (ngân hàng từ vựng), C2 (chi tiết từ), C6 (thêm/sửa từ của cô). Cô chỉ thấy kho chung đã duyệt và từ riêng của mình. */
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
                'topics' => $this->topicOptions(),
                'units' => $this->unitOptions($user),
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

    /** C6: form thêm từ mới. */
    public function create(Request $request): Response
    {
        Gate::authorize('create', Word::class);

        return Inertia::render('words/create', $this->formProps($request->user()));
    }

    public function store(SaveWordRequest $request, SaveOwnWord $save): RedirectResponse
    {
        Gate::authorize('create', Word::class);

        $word = $save->handle($request->user(), null, $request->validated(), $request->file('image'));

        return to_route('words.show', $word)->with('success', __(
            $word->image_state === 'processing' ? 'words.flash.created_processing' : 'words.flash.created',
            ['word' => $word->headword],
        ));
    }

    /** C6: sửa từ của cô (từ chung thì dùng `duplicate` để nhân bản trước). */
    public function edit(Request $request, Word $word, WordPresenter $presenter): Response
    {
        Gate::authorize('editOwn', $word);

        $word->load(['topic', 'unit', 'media.license']);

        return Inertia::render('words/edit', [
            ...$this->formProps($request->user()),
            'word' => $presenter->form($word, $request->user()),
        ]);
    }

    public function update(SaveWordRequest $request, Word $word, SaveOwnWord $save): RedirectResponse
    {
        Gate::authorize('editOwn', $word);

        $word = $save->handle($request->user(), $word, $request->validated(), $request->file('image'));

        return to_route('words.show', $word)->with('success', __(
            $word->image_state === 'processing' ? 'words.flash.updated_processing' : 'words.flash.updated',
            ['word' => $word->headword],
        ));
    }

    /** "Sửa từ này" ở C2 với từ chung: chép về "Từ của cô" rồi mở C6. */
    public function duplicate(Request $request, Word $word, DuplicateWordForTeacher $duplicate): RedirectResponse
    {
        Gate::authorize('view', $word);

        $user = $request->user();
        $owned = $word->owner_id !== null && $word->owner_id === $user->getKey();
        $copy = $owned ? $word : $duplicate->handle($user, $word);
        $existed = $owned || $copy->wasRecentlyCreated === false;

        return to_route('words.edit', $copy)->with('success', __(
            $existed ? 'words.flash.duplicate_existing' : 'words.flash.duplicated',
            ['word' => $copy->headword],
        ));
    }

    /** @return array<string, mixed> */
    private function formProps(User $user): array
    {
        return [
            'options' => [
                'topics' => $this->topicOptions(),
                'units' => $this->unitOptions($user),
                'ages' => array_map(fn (AgeBand $band): string => $band->value, AgeBand::cases()),
                'parts' => array_map(fn (PartOfSpeech $pos): string => $pos->value, PartOfSpeech::cases()),
            ],
            // Giọng nghe thử mặc định theo tài khoản (cài ở H1); Phase 1 giọng này chỉ để nghe thử, không lưu theo từ.
            'voice' => [
                'accent' => $user->default_accent?->value ?? 'en-GB',
                'gender' => $user->default_voice_gender?->value ?? 'female',
                'rate' => $user->default_speech_rate?->value ?? 'slow',
            ],
        ];
    }

    /** @return list<array{value: string, label: string}> */
    private function topicOptions(): array
    {
        return Topic::query()->orderBy('sort_order')->orderBy('name_vi')->get(['id', 'name_vi'])
            ->map(fn (Topic $t): array => ['value' => (string) $t->getKey(), 'label' => $t->name_vi])->values()->all();
    }

    /** @return list<array{value: string, label: string}> */
    private function unitOptions(User $user): array
    {
        return Unit::query()
            ->where(fn ($q) => $q->whereNull('owner_id')->orWhere('owner_id', $user->getKey()))
            ->orderBy('curriculum')->orderBy('sort_order')->orderBy('name')->get(['id', 'curriculum', 'name'])
            ->map(fn (Unit $u): array => [
                'value' => (string) $u->getKey(),
                'label' => filled($u->curriculum) ? "{$u->curriculum}: {$u->name}" : $u->name,
            ])->values()->all();
    }
}
