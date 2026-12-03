<?php

declare(strict_types=1);

use App\Enums\AgeBand;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('cô mới chưa làm quen bị chuyển tới /onboarding khi vào các trang của cô', function (string $path) {
    $user = User::factory()->notOnboarded()->create();

    $this->actingAs($user)->get($path)->assertRedirect(route('onboarding.show', absolute: false));
})->with(['dashboard', 'classes', 'classes/create', 'words', 'activities', 'assignments', 'onboarding/done']);

test('cô mới xác nhận email xong thì được chuyển tới màn làm quen', function () {
    $user = User::factory()->notOnboarded()->unverified()->create();
    $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), [
        'id' => $user->id,
        'hash' => sha1($user->email),
    ]);

    $this->actingAs($user)->get($url)->assertRedirect(route('dashboard', absolute: false).'?verified=1');
    $this->actingAs($user->fresh())->get('/dashboard')->assertRedirect(route('onboarding.show', absolute: false));
});

test('cô đã làm quen vào thẳng tổng quan, /onboarding chuyển về tổng quan', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get('/dashboard')->assertOk();
    $this->actingAs($user)->get('/onboarding')->assertRedirect(route('dashboard', absolute: false));
});

test('khách chưa đăng nhập bị chuyển về đăng nhập', function () {
    $this->get('/onboarding')->assertRedirect(route('login', absolute: false));
});

test('admin không vào được màn làm quen của cô', function () {
    $this->actingAs(User::factory()->admin()->create())->get('/onboarding')->assertForbidden();
});

test('cô chưa xác nhận email không vào được màn làm quen', function () {
    $user = User::factory()->notOnboarded()->unverified()->create();

    $this->actingAs($user)->get('/onboarding')->assertRedirect(route('verification.notice', absolute: false));
});

test('bước 1: chưa chọn thì bật sẵn 5–7 và đủ ba nhóm tuổi', function () {
    $user = User::factory()->notOnboarded()->create();

    $this->actingAs($user)->get('/onboarding')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('onboarding')
            ->where('step', 1)
            ->where('ageBands', ['2_4', '5_7', '8_10'])
            ->where('selectedAgeBands', ['5_7']));
});

test('bước 1: lưu nhiều nhóm tuổi theo thứ tự, bỏ trùng, rồi sang bước 2', function () {
    $user = User::factory()->notOnboarded()->create();

    $this->actingAs($user)->put('/onboarding/age-bands', ['age_bands' => ['8_10', '2_4', '8_10']])
        ->assertRedirect(route('onboarding.show', absolute: false));

    expect($user->fresh()->preferred_age_bands)->toBe(['2_4', '8_10']);

    $this->actingAs($user->fresh())->get('/onboarding')
        ->assertInertia(fn (Assert $page) => $page->where('step', 2)->where('selectedAgeBands', ['2_4', '8_10']));
});

test('bước 1: không chọn nhóm nào hoặc nhóm lạ thì báo lỗi tiếng Việt', function (array $payload) {
    $user = User::factory()->notOnboarded()->create();

    $this->actingAs($user)->from('/onboarding')->put('/onboarding/age-bands', $payload)
        ->assertRedirect('/onboarding')
        ->assertSessionHasErrors();

    expect($user->fresh()->preferred_age_bands)->toBeNull();
})->with([
    'rỗng' => [[]],
    'mảng rỗng' => [['age_bands' => []]],
    'nhóm lạ' => [['age_bands' => ['11_20']]],
    'không phải mảng' => [['age_bands' => '5_7']],
]);

test('bước 1: thông báo lỗi bằng tiếng Việt', function () {
    $user = User::factory()->notOnboarded()->create();

    $this->actingAs($user)->put('/onboarding/age-bands', ['age_bands' => []])
        ->assertSessionHasErrors(['age_bands' => 'Cô chọn ít nhất một nhóm tuổi nhé.']);
});

test('bước 2: tạo lớp đầu tiên với nhóm tuổi đầu tiên cô chọn, rồi sang bước 3', function () {
    $user = User::factory()->notOnboarded()->create(['preferred_age_bands' => ['5_7', '8_10']]);

    $this->actingAs($user)->post('/onboarding/classroom', ['name' => '  Lớp 5–7 tuổi A '])
        ->assertRedirect(route('onboarding.done', absolute: false));

    $classroom = Classroom::query()->where('teacher_id', $user->id)->sole();
    expect($classroom->name)->toBe('Lớp 5–7 tuổi A')
        ->and($classroom->age_band)->toBe(AgeBand::Age5To7)
        ->and($classroom->students()->count())->toBe(0)
        ->and($user->fresh()->hasOnboarded())->toBeTrue();

    $this->actingAs($user->fresh())->get('/onboarding/done')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('onboarding')->where('step', 3));
});

test('bước 2: bỏ qua vẫn sang bước 3, không tạo lớp', function () {
    $user = User::factory()->notOnboarded()->create(['preferred_age_bands' => ['2_4']]);

    $this->actingAs($user)->post('/onboarding/classroom/skip')
        ->assertRedirect(route('onboarding.done', absolute: false));

    expect(Classroom::query()->count())->toBe(0)
        ->and($user->fresh()->hasOnboarded())->toBeTrue();

    $this->actingAs($user->fresh())->get('/dashboard')->assertOk();
});

test('bước 2: tên lớp trống hoặc quá dài thì báo lỗi và chưa coi là làm quen xong', function (string $name) {
    $user = User::factory()->notOnboarded()->create(['preferred_age_bands' => ['5_7']]);

    $this->actingAs($user)->from('/onboarding')->post('/onboarding/classroom', ['name' => $name])
        ->assertRedirect('/onboarding')
        ->assertSessionHasErrors('name');

    expect(Classroom::query()->count())->toBe(0)
        ->and($user->fresh()->hasOnboarded())->toBeFalse();
})->with(['trống' => '', 'toàn khoảng trắng' => '   ', 'quá dài' => str_repeat('a', 101)]);

test('bước 2 mà chưa chọn nhóm tuổi thì quay lại bước 1, không tạo gì', function () {
    $user = User::factory()->notOnboarded()->create();

    $this->actingAs($user)->post('/onboarding/classroom', ['name' => 'Lớp A'])
        ->assertRedirect(route('onboarding.show', absolute: false));
    $this->actingAs($user)->post('/onboarding/classroom/skip')
        ->assertRedirect(route('onboarding.show', absolute: false));

    expect(Classroom::query()->count())->toBe(0)
        ->and($user->fresh()->hasOnboarded())->toBeFalse();
});

test('cô đã làm quen xong không dùng lại được các thao tác ghi của A5', function () {
    $user = User::factory()->create(['preferred_age_bands' => ['5_7']]);

    $this->actingAs($user)->post('/onboarding/classroom', ['name' => 'Lớp thừa'])
        ->assertRedirect(route('dashboard', absolute: false));
    $this->actingAs($user)->put('/onboarding/age-bands', ['age_bands' => ['2_4']])
        ->assertRedirect(route('dashboard', absolute: false));

    expect(Classroom::query()->count())->toBe(0)
        ->and($user->fresh()->preferred_age_bands)->toBe(['5_7']);
});

test('nhóm tuổi và onboarded_at không gán hàng loạt được (không đăng ký tự đặt)', function () {
    $user = User::factory()->notOnboarded()->create();

    $user->fill(['onboarded_at' => now(), 'preferred_age_bands' => ['2_4']])->save();

    expect($user->fresh()->hasOnboarded())->toBeFalse();
});

test('đăng ký mới tạo cô chưa làm quen', function () {
    $this->post('/register', [
        'name' => 'Cô Mai',
        'email' => 'co.mai@example.com',
        'password' => 'matkhau-dai-123',
        'password_confirmation' => 'matkhau-dai-123',
        'terms' => true,
    ]);

    $user = User::query()->where('email', 'co.mai@example.com')->first();
    expect($user)->not->toBeNull()
        ->and($user->hasOnboarded())->toBeFalse();
});
