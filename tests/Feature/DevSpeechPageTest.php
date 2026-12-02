<?php

declare(strict_types=1);

use App\Enums\Accent;
use App\Enums\SpeechRate;
use App\Enums\VoiceGender;
use App\Models\Activity;
use App\Models\User;

// P1.06: trang thử giọng đọc chỉ hiện ở môi trường local.

test('/dev/speech mở được ở môi trường local', function () {
    $this->app->detectEnvironment(fn () => 'local');

    $this->get('/dev/speech')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('dev/speech'));
});

test('/dev/speech trả 404 ở môi trường testing, staging và production', function (string $environment) {
    $this->app->detectEnvironment(fn () => $environment);

    $this->get('/dev/speech')->assertNotFound();
})->with(['testing', 'staging', 'production']);

test('enum giọng đọc khớp với bộ chọn: 2 vùng, 2 kiểu giọng, 3 mức tốc độ', function () {
    expect(array_column(Accent::cases(), 'value'))->toBe(['en-GB', 'en-US'])
        ->and(array_column(VoiceGender::cases(), 'value'))->toBe(['female', 'male'])
        ->and(array_column(SpeechRate::cases(), 'value'))->toBe(['slow', 'medium', 'normal']);
});

test('bài và tài khoản lưu được mức tốc độ Vừa, mặc định vẫn là Chậm', function () {
    $user = User::factory()->create();
    expect($user->fresh()->default_speech_rate)->toBe(SpeechRate::Slow);

    $activity = Activity::factory()->create([
        'default_accent' => Accent::AmericanEnglish,
        'voice_gender' => VoiceGender::Male,
        'speech_rate' => SpeechRate::Medium,
    ]);

    $fresh = $activity->fresh();
    expect($fresh->default_accent)->toBe(Accent::AmericanEnglish)
        ->and($fresh->voice_gender)->toBe(VoiceGender::Male)
        ->and($fresh->speech_rate)->toBe(SpeechRate::Medium);
});
