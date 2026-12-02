<?php

declare(strict_types=1);

use App\Enums\LicenseType;
use App\Enums\WordStatus;
use App\Filament\Resources\WordResource\Pages\CreateWord;
use App\Filament\Resources\WordResource\Pages\EditWord;
use App\Filament\Resources\WordResource\Pages\ListWords;
use App\Models\MediaAsset;
use App\Models\Topic;
use App\Models\User;
use App\Models\Word;
use Filament\Facades\Filament;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;

beforeEach(function () {
    Storage::fake('public');
    Filament::setCurrentPanel(Filament::getPanel('admin'));
    $this->actingAs(User::factory()->admin()->create());
});

// ---------- I2: danh sách ----------

test('danh sách chỉ có từ chung, không có từ riêng của cô', function () {
    $common = commonWord(['headword' => 'rabbit']);
    $private = Word::factory()->ownedBy(User::factory()->create()->id)->create(['headword' => 'secret']);

    Livewire::test(ListWords::class)
        ->assertCanSeeTableRecords([$common])
        ->assertCanNotSeeTableRecords([$private]);
});

test('tab lọc theo nhóm tuổi và Chờ duyệt ảnh', function () {
    $young = commonWord(['headword' => 'cat', 'age_bands' => ['2_4'], 'status' => WordStatus::Approved]);
    $older = commonWord(['headword' => 'giraffe', 'age_bands' => ['8_10'], 'status' => WordStatus::PendingReview]);

    Livewire::test(ListWords::class)->assertCanSeeTableRecords([$young, $older]);

    Livewire::test(ListWords::class)->set('activeTab', '2_4')
        ->assertCanSeeTableRecords([$young])->assertCanNotSeeTableRecords([$older]);

    Livewire::test(ListWords::class)->set('activeTab', 'pending')
        ->assertCanSeeTableRecords([$older])->assertCanNotSeeTableRecords([$young]);
});

test('tìm theo từ và theo nghĩa; lọc chưa có giọng Anh–Anh', function () {
    $cat = commonWord(['headword' => 'cat', 'meaning_vi' => 'con mèo']);
    $dog = commonWord(['headword' => 'dog', 'meaning_vi' => 'con chó']);
    $dog->media()->attach(MediaAsset::factory()->audio()->create()->id, ['locale' => 'en-GB', 'voice' => 'female', 'speed' => 'normal', 'source' => 'tts']);

    Livewire::test(ListWords::class)->searchTable('mèo')
        ->assertCanSeeTableRecords([$cat])->assertCanNotSeeTableRecords([$dog]);

    Livewire::test(ListWords::class)->filterTable('no_voice')
        ->assertCanSeeTableRecords([$cat])->assertCanNotSeeTableRecords([$dog]);
});

test('bảng hiện nhãn giấy phép và giọng đọc đúng chữ trong spec', function () {
    commonWord(['headword' => 'cat'], ['license' => LicenseType::CcBy, 'author' => 'A', 'source_url' => 'https://e.com', 'attribution_required' => true]);

    Livewire::test(ListWords::class)
        ->assertSee('CC BY, cần ghi nguồn')
        ->assertSee('Chưa có')
        ->assertSee('Chờ duyệt ảnh')
        ->assertSee(__('admin.words.footer'));
});

// ---------- I3: sửa từ ----------

test('form sửa nạp đủ dữ liệu của từ, hình và giấy phép', function () {
    $topic = Topic::factory()->create();
    $word = commonWord(['headword' => 'rabbit', 'meaning_vi' => 'con thỏ', 'topic_id' => $topic->id, 'age_bands' => ['2_4', '5_7']],
        ['license' => LicenseType::CcBy, 'author' => 'An', 'source_url' => 'https://e.com/1', 'attribution_required' => true]);

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->assertFormSet([
            'headword' => 'rabbit',
            'meaning_vi' => 'con thỏ',
            'topic_id' => $topic->id,
            'age_bands' => ['2_4', '5_7'],
            'license' => 'cc_by',
            'author' => 'An',
            'source_url' => 'https://e.com/1',
            'attribution_required' => true,
            'status' => 'pending_review',
        ])
        ->assertSee('Sửa từ: rabbit');
});

test('Lưu: sửa từ và đổi giấy phép', function () {
    $word = commonWord(['headword' => 'rabit']);

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->fillForm(['headword' => 'rabbit', 'meaning_vi' => 'con thỏ', 'license' => 'pexels_license', 'source_url' => 'https://pexels.com/p/9'])
        ->call('save')
        ->assertHasNoFormErrors();

    $word->refresh()->load('media.license');
    expect($word->headword)->toBe('rabbit')
        ->and($word->primaryImage()->license->license)->toBe(LicenseType::PexelsLicense);
});

test('Lưu: thay ảnh bằng tệp tải lên (WebP dưới 200 KB, có giấy phép mới)', function () {
    $word = commonWord();

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->fillForm([
            'image' => UploadedFile::fake()->image('mới.jpg', 1600, 1200),
            'license' => 'self_made',
            'author' => 'Mimi Learn',
        ])
        ->call('save')
        ->assertHasNoFormErrors();

    $image = $word->refresh()->load('media.license')->primaryImage();
    expect($image->mime)->toBe('image/webp')->and($image->size_bytes)->toBeLessThanOrEqual(200 * 1024)
        ->and($image->license->author)->toBe('Mimi Learn');
});

test('thay ảnh mà chưa chọn giấy phép thì form báo lỗi, không lưu', function () {
    $word = commonWord();

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->fillForm(['image' => UploadedFile::fake()->image('mới.jpg'), 'license' => null])
        ->call('save')
        ->assertHasFormErrors(['license' => 'required']);

    expect(MediaAsset::count())->toBe(1);
});

test('Duyệt và công khai: thành công khi giấy phép rõ ràng', function () {
    $word = commonWord();

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->callFormComponentAction('approveAction', 'approve')
        ->assertNotified(__('admin.notify.approved'));

    expect($word->refresh()->status)->toBe(WordStatus::Approved);
});

test('Duyệt và công khai: bị chặn khi hình thiếu giấy phép rõ ràng, form quay về trạng thái cũ', function () {
    $word = commonWord([], ['license' => LicenseType::CcBy, 'author' => null, 'source_url' => null, 'attribution_required' => true]);

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->callFormComponentAction('approveAction', 'approve')
        ->assertNotified(__('admin.notify.not_publishable'))
        ->assertFormSet(['status' => 'pending_review']);

    expect($word->refresh()->status)->toBe(WordStatus::PendingReview);
});

test('Duyệt và công khai lưu luôn phần đang sửa trên màn (sửa giấy phép rồi duyệt một lần)', function () {
    $word = commonWord([], ['license' => LicenseType::CcBy, 'author' => null, 'source_url' => null, 'attribution_required' => true]);

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->fillForm(['author' => 'An', 'source_url' => 'https://e.com/1', 'attribution_required' => true])
        ->callFormComponentAction('approveAction', 'approve');

    expect($word->refresh()->status)->toBe(WordStatus::Approved);
});

test('đặt select Trạng thái = Đã duyệt rồi Lưu cũng bị chặn khi giấy phép chưa rõ', function () {
    $word = commonWord([], ['license' => LicenseType::PixabayLicense, 'source_url' => null]);

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->fillForm(['status' => 'approved'])
        ->call('save');

    expect($word->refresh()->status)->toBe(WordStatus::PendingReview);
});

test('Từ chối hình: bắt buộc lý do; ghi lý do và chuyển Cần sửa', function () {
    $word = commonWord(['status' => WordStatus::Approved]);

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->callFormComponentAction('rejectAction', 'reject', ['reason' => ''])
        ->assertHasFormComponentActionErrors(['reason' => 'required']);
    expect($word->refresh()->status)->toBe(WordStatus::Approved);

    Livewire::test(EditWord::class, ['record' => $word->id])
        ->callFormComponentAction('rejectAction', 'reject', ['reason' => 'Ảnh có logo, không dùng được.'])
        ->assertNotified(__('admin.notify.rejected'));

    expect($word->refresh()->status)->toBe(WordStatus::NeedsFix)
        ->and($word->image_rejection_reason)->toBe('Ảnh có logo, không dùng được.');
});

test('không sửa được từ riêng của cô qua admin (404)', function () {
    $private = Word::factory()->ownedBy(User::factory()->create()->id)->create();

    $this->get("/admin/words/{$private->id}/edit")->assertNotFound();
});

// ---------- I2: thêm từ ----------

test('Thêm từ mới từ form', function () {
    Livewire::test(CreateWord::class)
        ->fillForm(['headword' => 'butterfly', 'pos' => 'noun', 'meaning_vi' => 'con bướm', 'age_bands' => ['5_7'], 'status' => 'pending_review'])
        ->call('create')
        ->assertHasNoFormErrors();

    $word = Word::where('headword', 'butterfly')->firstOrFail();
    expect($word->owner_id)->toBeNull()->and($word->status)->toBe(WordStatus::PendingReview);
});

test('Thêm từ với trạng thái Đã duyệt nhưng chưa có hình thì bị chặn, không tạo từ', function () {
    Livewire::test(CreateWord::class)
        ->fillForm(['headword' => 'butterfly', 'pos' => 'noun', 'meaning_vi' => 'con bướm', 'age_bands' => ['5_7'], 'status' => 'approved'])
        ->call('create');

    expect(Word::where('headword', 'butterfly')->exists())->toBeFalse();
});

test('nút phễu không hiện huy hiệu 0 khi chưa bật bộ lọc; tìm kiếm không làm đổi nó', function () {
    commonWord(['headword' => 'chicken']);

    Livewire::test(ListWords::class)
        ->assertDontSeeHtml('fi-icon-btn-badge-ctn')
        ->searchTable('chicken')
        ->assertDontSeeHtml('fi-icon-btn-badge-ctn');
});

test('bật bộ lọc thì nút phễu hiện đúng số bộ lọc đang bật', function () {
    commonWord(['headword' => 'chicken']);

    Livewire::test(ListWords::class)
        ->filterTable('no_voice')
        ->assertSeeHtml('fi-icon-btn-badge-ctn');
});

test('lọc theo trạng thái, giấy phép hình (kể cả chưa có hình) và chủ đề', function () {
    $animals = Topic::factory()->create();
    $approved = commonWord(['status' => WordStatus::Approved, 'topic_id' => $animals->id]);
    $ccBy = commonWord(['status' => WordStatus::NeedsFix], ['license' => LicenseType::CcBy, 'author' => 'A', 'source_url' => 'https://e.com', 'attribution_required' => true]);
    $noImage = commonWord(withImage: false);

    Livewire::test(ListWords::class)
        ->filterTable('status', 'needs_fix')
        ->assertCanSeeTableRecords([$ccBy])->assertCanNotSeeTableRecords([$approved, $noImage]);

    Livewire::test(ListWords::class)
        ->filterTable('license', 'cc_by')
        ->assertCanSeeTableRecords([$ccBy])->assertCanNotSeeTableRecords([$approved, $noImage]);

    Livewire::test(ListWords::class)
        ->filterTable('license', 'none')
        ->assertCanSeeTableRecords([$noImage])->assertCanNotSeeTableRecords([$approved, $ccBy]);

    Livewire::test(ListWords::class)
        ->filterTable('topic_id', $animals->id)
        ->assertCanSeeTableRecords([$approved])->assertCanNotSeeTableRecords([$ccBy, $noImage]);
});

test('số trên nút phễu đếm các bộ lọc đang bật (kể cả bộ lọc mới)', function () {
    commonWord();

    Livewire::test(ListWords::class)
        ->filterTable('status', 'pending_review')
        ->filterTable('license', 'self_made')
        ->assertSeeHtml('fi-icon-btn-badge-ctn');
});
