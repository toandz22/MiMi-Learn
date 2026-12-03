<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Words\BuildWordPickerProps;
use App\Actions\Words\DuplicateWordForTeacher;
use App\Actions\Words\SaveOwnWord;
use App\Enums\PartOfSpeech;
use App\Http\Requests\Words\ListWordsRequest;
use App\Http\Requests\Words\SaveWordRequest;
use App\Models\User;
use App\Models\Word;
use App\Support\Words\WordFilterOptions;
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
    public function index(ListWordsRequest $request, BuildWordPickerProps $props): Response
    {
        return Inertia::render('words/index', $props->handle($request->user(), $request->validated()));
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
                'topics' => WordFilterOptions::topics(),
                'units' => WordFilterOptions::units($user),
                'ages' => WordFilterOptions::ages(),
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
}
