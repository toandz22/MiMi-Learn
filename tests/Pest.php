<?php

declare(strict_types=1);

use App\Enums\WordStatus;
use App\Models\AssetLicense;
use App\Models\MediaAsset;
use App\Models\Word;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind a different classes or traits.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

/*
|--------------------------------------------------------------------------
| Expectations
|--------------------------------------------------------------------------
|
| When you're writing tests, you often need to check that values meet certain conditions. The
| "expect()" function gives you access to a set of "expectations" methods that you can use
| to assert different things. Of course, you may extend the Expectation API at any time.
|
*/

expect()->extend('toBeOne', function () {
    return $this->toBe(1);
});

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-the-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

function something()
{
    // ..
}

/**
 * Từ chung có sẵn một hình chính. Giấy phép mặc định là "tự tạo" có tác giả (rõ ràng).
 *
 * @param  array<string, mixed>  $word
 * @param  array<string, mixed>  $license  Ghi đè thuộc tính giấy phép của hình.
 */
function commonWord(array $word = [], array $license = [], bool $withImage = true): Word
{
    $model = Word::factory()->create($word + ['status' => WordStatus::PendingReview]);

    if ($withImage) {
        $asset = MediaAsset::factory()->create([
            'asset_license_id' => AssetLicense::factory()->create($license)->id,
        ]);
        $model->media()->attach($asset->id, ['is_primary' => true, 'source' => 'uploaded']);
    }

    return $model->refresh();
}
