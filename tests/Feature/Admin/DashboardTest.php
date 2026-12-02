<?php

declare(strict_types=1);

use App\Enums\WordStatus;
use App\Filament\Widgets\AdminStats;
use App\Filament\Widgets\AdminTodoList;
use App\Models\MediaAsset;
use App\Models\User;
use App\Models\Word;
use Filament\Facades\Filament;
use Livewire\Livewire;

beforeEach(function () {
    Filament::setCurrentPanel(Filament::getPanel('admin'));
    $this->actingAs(User::factory()->admin()->create());
});

test('thẻ số đếm đúng hình chờ duyệt, từ chưa có giọng Anh–Anh và cô mới tuần này', function () {
    commonWord(['status' => WordStatus::PendingReview]);
    commonWord(['status' => WordStatus::PendingReview]);
    $approved = commonWord(['status' => WordStatus::Approved]);

    // Từ này đã có giọng en-GB nên không tính vào "chưa có giọng".
    $audio = MediaAsset::factory()->audio()->create();
    $approved->media()->attach($audio->id, ['locale' => 'en-GB', 'voice' => 'female', 'speed' => 'normal', 'source' => 'tts']);

    // Từ riêng của cô không thuộc kho chung.
    Word::factory()->ownedBy(User::factory()->create()->id)->create();

    User::factory()->create(['created_at' => now()]);
    User::factory()->create(['created_at' => now()->subWeeks(3)]);

    expect(AdminStats::pendingImages())->toBe(2)
        ->and(AdminStats::wordsWithoutVoice())->toBe(2)
        ->and(AdminStats::newTeachersThisWeek())->toBe(2); // cô tạo ở trên + người owner của từ riêng
});

test('bảng Việc cần làm liệt kê việc có thật, kèm liên kết mở', function () {
    commonWord(['status' => WordStatus::PendingReview]);

    Livewire::test(AdminTodoList::class)
        ->assertSee('Duyệt 1 hình mới thêm')
        ->assertSee('Tạo giọng đọc cho 1 từ')
        ->assertSee(__('admin.dashboard.todo.open'));
});

test('không còn việc thì báo trống', function () {
    Livewire::test(AdminTodoList::class)->assertSee(__('admin.dashboard.todo.empty'));
});
