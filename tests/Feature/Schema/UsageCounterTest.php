<?php

declare(strict_types=1);

use App\Models\UsageCounter;
use App\Models\User;
use Illuminate\Database\QueryException;

test('mỗi cô chỉ có một bộ đếm cho mỗi tháng', function () {
    $user = User::factory()->create();
    UsageCounter::factory()->create(['user_id' => $user->id, 'period' => '2026-12']);

    expect(fn () => UsageCounter::factory()->create(['user_id' => $user->id, 'period' => '2026-12']))
        ->toThrow(QueryException::class);

    expect(UsageCounter::factory()->create(['user_id' => $user->id, 'period' => '2027-01']))->period->toBe('2027-01');
});

test('xóa cô xóa bộ đếm hạn mức của cô', function () {
    $user = User::factory()->create();
    UsageCounter::factory()->create(['user_id' => $user->id]);

    $user->delete();

    expect(UsageCounter::query()->count())->toBe(0);
});
