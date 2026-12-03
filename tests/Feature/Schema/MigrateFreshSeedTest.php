<?php

declare(strict_types=1);

use App\Models\Student;
use App\Models\User;
use App\Models\Word;
use Database\Seeders\DemoSeeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/*
 * `migrate:fresh --seed` chạy trên một file SQLite riêng (không phải DB của test hiện tại),
 * vì migrate:fresh xóa mọi bảng và không chạy được trong transaction của RefreshDatabase.
 */
beforeEach(function () {
    Storage::fake('public');

    $this->freshBase = tempnam(sys_get_temp_dir(), 'mimi-fresh-');
    $this->freshDb = $this->freshBase.'.sqlite';
    touch($this->freshDb);

    config(['database.connections.fresh' => [
        'driver' => 'sqlite',
        'database' => $this->freshDb,
        'prefix' => '',
        'foreign_key_constraints' => true,
    ]]);
    DB::purge('fresh');
});

afterEach(function () {
    DB::purge('fresh');
    @unlink($this->freshDb);
    @unlink($this->freshBase);
});

test('migrate:fresh --seed chạy sạch và đổ đúng dữ liệu demo', function () {
    $exit = Artisan::call('migrate:fresh', ['--database' => 'fresh', '--seed' => true, '--force' => true]);

    expect($exit)->toBe(0);

    $db = DB::connection('fresh');

    expect($db->table('words')->count())->toBe(100)
        ->and($db->table('topics')->count())->toBe(10)
        ->and($db->table('topics')->pluck('slug')->sort()->values()->all())
        ->toBe(['animals', 'body', 'colors', 'family', 'food', 'jobs', 'numbers', 'objects', 'school', 'weather'])
        ->and($db->table('users')->where('role', 'admin')->count())->toBe(1)
        ->and($db->table('users')->where('role', 'teacher')->count())->toBe(1)
        ->and($db->table('classrooms')->count())->toBe(1)
        ->and($db->table('students')->count())->toBe(10);
});

test('mỗi từ mẫu đều có ảnh và mỗi ảnh đều có giấy phép', function () {
    Artisan::call('migrate:fresh', ['--database' => 'fresh', '--seed' => true, '--force' => true]);
    $db = DB::connection('fresh');

    $wordsWithoutImage = $db->table('words')
        ->whereNotExists(fn ($q) => $q->from('word_media')->whereColumn('word_media.word_id', 'words.id'))
        ->count();

    expect($wordsWithoutImage)->toBe(0)
        ->and($db->table('media_assets')->count())->toBe(100)
        ->and($db->table('media_assets')->whereNull('asset_license_id')->count())->toBe(0)
        ->and($db->table('asset_licenses')->where('license', 'self_made')->count())->toBe(100);
});

test('chạy seeder lần hai không tạo dữ liệu trùng', function () {
    Artisan::call('migrate:fresh', ['--database' => 'fresh', '--seed' => true, '--force' => true]);
    Artisan::call('db:seed', ['--database' => 'fresh', '--force' => true]);
    $db = DB::connection('fresh');

    expect($db->table('words')->count())->toBe(100)
        ->and($db->table('media_assets')->count())->toBe(100)
        ->and($db->table('users')->count())->toBe(2)
        ->and($db->table('students')->count())->toBe(10);
});

test('mọi migration đều có down() chạy được (rollback toàn bộ)', function () {
    Artisan::call('migrate', ['--database' => 'fresh', '--force' => true]);
    $exit = Artisan::call('migrate:reset', ['--database' => 'fresh', '--force' => true]);

    expect($exit)->toBe(0);

    $tables = collect(DB::connection('fresh')->select("select name from sqlite_master where type = 'table' and name not like 'sqlite_%'"))
        ->pluck('name')
        ->reject('migrations')
        ->all();

    expect($tables)->toBe([]);
});

test('DemoSeeder không chạy ở production', function () {
    app()->detectEnvironment(fn () => 'production');

    try {
        expect(fn () => (new DemoSeeder)->run())->toThrow(RuntimeException::class);
    } finally {
        app()->detectEnvironment(fn () => 'testing');
    }

    expect(User::query()->where('email', 'admin@mimi.test')->exists())->toBeFalse();
});

test('dữ liệu demo chỉ có biệt danh, không có họ tên đầy đủ', function () {
    Artisan::call('migrate:fresh', ['--database' => 'fresh', '--seed' => true, '--force' => true]);

    $names = DB::connection('fresh')->table('students')->pluck('display_name');

    expect($names)->toHaveCount(10)
        ->and($names->every(fn (string $name) => ! str_contains($name, ' ')))->toBeTrue();
});

test('model đọc được dữ liệu seed: từ có chủ đề, nhóm tuổi, ảnh', function () {
    Artisan::call('migrate:fresh', ['--database' => 'fresh', '--seed' => true, '--force' => true]);

    // Truy vấn rõ ràng trên kết nối 'fresh', không đổi kết nối mặc định của test.
    $word = Word::on('fresh')->where('headword', 'cat')->firstOrFail();

    expect($word->topic->slug)->toBe('animals')
        ->and($word->owner_id)->toBeNull()
        ->and($word->age_bands->pluck('value')->all())->toBe(['2_4', '5_7'])
        ->and($word->media)->toHaveCount(1)
        ->and($word->media->first()->license->license->value)->toBe('self_made');

    expect(User::on('fresh')->where('email', 'admin@mimi.test')->firstOrFail()->isAdmin())->toBeTrue()
        ->and(Student::on('fresh')->count())->toBe(10);
});
