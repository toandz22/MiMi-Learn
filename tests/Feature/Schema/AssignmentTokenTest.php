<?php

declare(strict_types=1);

use App\Models\Assignment;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/* Nguyên tắc 1: link lớp mang token ngẫu nhiên, có hạn, thu hồi được. */

test('token tự sinh, ngẫu nhiên, đủ dài', function () {
    $a = Assignment::factory()->create();
    $b = Assignment::factory()->create();

    expect($a->token)->toHaveLength(Assignment::TOKEN_LENGTH)
        ->and($a->token)->toMatch('/^[A-Za-z0-9]+$/')
        ->and($a->token)->not->toBe($b->token);
});

test('token không gán hàng loạt được', function () {
    $assignment = Assignment::factory()->create();
    $snapshotId = $assignment->activity_snapshot_id;

    $other = Assignment::create([
        'activity_snapshot_id' => $snapshotId,
        'classroom_id' => $assignment->classroom_id,
        'token' => 'do-nguoi-dung-tu-dat',
    ]);

    expect($other->token)->not->toBe('do-nguoi-dung-tu-dat');
});

test('token là duy nhất và có index', function () {
    $a = Assignment::factory()->create();
    $b = Assignment::factory()->create();

    expect(fn () => DB::table('assignments')->where('id', $b->id)->update(['token' => $a->token]))
        ->toThrow(QueryException::class);

    $unique = collect(Schema::getIndexes('assignments'))
        ->first(fn (array $index) => $index['columns'] === ['token']);

    expect($unique)->not->toBeNull()
        ->and($unique['unique'])->toBeTrue();
});

test('link hết hiệu lực khi bị thu hồi hoặc hết hạn', function () {
    $active = Assignment::factory()->create();
    $revoked = Assignment::factory()->revoked()->create();
    $expired = Assignment::factory()->expired()->create();
    $noExpiry = Assignment::factory()->create(['expires_at' => null]);

    expect($active->isActive())->toBeTrue()
        ->and($revoked->isActive())->toBeFalse()
        ->and($expired->isActive())->toBeFalse()
        ->and($noExpiry->isActive())->toBeTrue()
        ->and(Assignment::active()->pluck('id')->sort()->values()->all())
        ->toBe(collect([$active->id, $noExpiry->id])->sort()->values()->all());
});
