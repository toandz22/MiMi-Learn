<?php

declare(strict_types=1);

use App\Actions\Classrooms\AddStudents;
use App\Models\Activity;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\AttemptAnswer;
use App\Models\Classroom;
use App\Models\Student;
use App\Models\User;
use App\Models\Word;
use Illuminate\Testing\TestResponse;

function teacher(): User
{
    return User::factory()->create();
}

/** Tạo lớp qua route thật. */
function createClass(User $teacher, string $students, array $extra = []): TestResponse
{
    return test()->actingAs($teacher)->post('/classes', array_merge([
        'name' => 'Lớp 5–7 tuổi A',
        'age_band' => '5_7',
        'students' => $students,
    ], $extra));
}

// --- Tạo lớp (B4) ---------------------------------------------------------

test('cô tạo lớp với 10 bé, mã tự sinh A01 đến A10', function () {
    $teacher = teacher();
    $names = ['Bảo An', 'Minh Khoa', 'Bin', 'Bơ', 'Cún', 'Su', 'Na', 'Mít', 'Nấm', 'Xíu'];

    $response = createClass($teacher, implode("\n", $names));

    $classroom = Classroom::query()->where('teacher_id', $teacher->id)->sole();
    $response->assertRedirect(route('classes.show', $classroom, absolute: false));
    expect($classroom->name)->toBe('Lớp 5–7 tuổi A')
        ->and($classroom->age_band->value)->toBe('5_7');

    $students = $classroom->students()->orderBy('id')->get();
    expect($students)->toHaveCount(10)
        ->and($students->pluck('display_name')->all())->toBe($names)
        ->and($students->pluck('code')->all())->toBe(['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10']);
});

test('dòng trống bị bỏ và khoảng trắng thừa được dọn', function () {
    $teacher = teacher();

    createClass($teacher, "  Bảo   An \n\n   \r\nMinh Khoa\n")->assertSessionHasNoErrors();

    $names = Classroom::query()->sole()->students()->orderBy('id')->pluck('display_name')->all();
    expect($names)->toBe(['Bảo An', 'Minh Khoa']);
});

test('tên trùng trong lớp thì tự thêm mã', function () {
    $teacher = teacher();

    createClass($teacher, "Bin\nBin\nbin\nBơ");

    $students = Classroom::query()->sole()->students()->orderBy('id')->get();
    expect($students->pluck('display_name')->all())->toBe(['Bin', 'Bin (A02)', 'bin (A03)', 'Bơ']);
});

test('có thể tạo lớp chưa có bé, thêm bé sau', function () {
    $teacher = teacher();

    createClass($teacher, '')->assertSessionHasNoErrors();

    expect(Classroom::query()->sole()->students()->count())->toBe(0);
});

test('tên lớp bắt buộc và nhóm tuổi phải chọn đúng một trong ba', function () {
    $teacher = teacher();

    createClass($teacher, 'Bin', ['name' => '  '])->assertSessionHasErrors('name');
    createClass($teacher, 'Bin', ['age_band' => ''])->assertSessionHasErrors('age_band');
    createClass($teacher, 'Bin', ['age_band' => '11_12'])->assertSessionHasErrors('age_band');

    expect(Classroom::query()->count())->toBe(0);
});

test('chặn dòng giống số điện thoại', function (string $line) {
    $teacher = teacher();

    createClass($teacher, "Bin\n{$line}\nBơ")->assertSessionHasErrors('students');

    expect(Classroom::query()->count())->toBe(0)->and(Student::query()->count())->toBe(0);
})->with([
    'số liền' => '0912345678',
    'có dấu cách' => '0912 345 678',
    'có +84' => '+84 912 345 678',
    'có dấu chấm' => '091.234.5678',
    'kèm chữ' => 'Bin 0912345678',
]);

test('chặn dòng giống ngày sinh', function (string $line) {
    createClass(teacher(), $line)->assertSessionHasErrors('students');

    expect(Student::query()->count())->toBe(0);
})->with([
    'dd/mm/yyyy' => '05/03/2019',
    'd-m-yy' => '5-3-19',
    'yyyy-mm-dd' => '2019-03-05',
    'dd.mm.yyyy' => '05.03.2019',
    'kèm tên' => 'Bin 5/3/2019',
]);

test('thông báo lỗi nói rõ số dòng', function () {
    createClass(teacher(), "Bin\nBơ\n0912345678")
        ->assertSessionHasErrors(['students' => 'Dòng 3 giống số điện thoại. Cô chỉ nhập tên gọi hoặc mã, không nhập số điện thoại.']);
});

test('chặn dòng dài quá 30 ký tự', function () {
    createClass(teacher(), str_repeat('a', 31))->assertSessionHasErrors('students');
    createClass(teacher(), str_repeat('a', 30))->assertSessionHasNoErrors();
});

test('tên gọi và mã bình thường không bị chặn nhầm', function (string $line) {
    createClass(teacher(), $line)->assertSessionHasNoErrors();

    expect(Student::query()->count())->toBe(1);
})->with(['Bảo An', 'A01', 'Bé Na 2', 'Nguyễn Văn An', 'Su (lớp 1)', 'Bin 2019', 'Mít 12345']);

test('tối đa 60 bé mỗi lớp', function () {
    $sixty = implode("\n", array_map(fn (int $i): string => "Bé {$i}", range(1, 60)));

    createClass(teacher(), $sixty)->assertSessionHasNoErrors();
    expect(Student::query()->count())->toBe(60);

    createClass(teacher(), $sixty."\nBé 61")->assertSessionHasErrors('students');
    expect(Student::query()->count())->toBe(60);
});

// --- Thêm bé, sửa, xóa (B3) -----------------------------------------------

test('thêm bé vào lớp đã có, mã nối tiếp và tối đa 60 bé', function () {
    $teacher = teacher();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    (new AddStudents)($classroom, ['Bin', 'Bơ']);

    $this->actingAs($teacher)->post("/classes/{$classroom->id}/students", ['students' => "Cún\nBin"])
        ->assertRedirect(route('classes.show', $classroom, absolute: false));

    expect($classroom->students()->orderBy('id')->pluck('display_name', 'code')->all())
        ->toBe(['A01' => 'Bin', 'A02' => 'Bơ', 'A03' => 'Cún', 'A04' => 'Bin (A04)']);

    $this->actingAs($teacher)->post("/classes/{$classroom->id}/students", ['students' => ''])->assertSessionHasErrors('students');

    $many = implode("\n", array_map(fn (int $i): string => "Bé {$i}", range(1, 57)));
    $this->actingAs($teacher)->post("/classes/{$classroom->id}/students", ['students' => $many])->assertSessionHasErrors('students');
});

test('mã sau khi xóa bé không bị dùng lại cho bé cũ ở giữa', function () {
    $teacher = teacher();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    (new AddStudents)($classroom, ['Bin', 'Bơ', 'Cún']);
    $classroom->students()->where('code', 'A02')->delete();

    (new AddStudents)($classroom, ['Su']);

    expect($classroom->students()->pluck('code')->all())->toContain('A01', 'A03', 'A04')->not->toContain('A02');
});

test('cô sửa tên gọi của bé', function () {
    $teacher = teacher();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    [$bin, $bo] = (new AddStudents)($classroom, ['Bin', 'Bơ']);

    $this->actingAs($teacher)->patch("/classes/{$classroom->id}/students/{$bo->id}", ['display_name' => '  Bơ   Bơ '])
        ->assertSessionHasNoErrors();
    expect($bo->fresh()->display_name)->toBe('Bơ Bơ');

    // Đổi sang tên đã có thì tự thêm mã.
    $this->actingAs($teacher)->patch("/classes/{$classroom->id}/students/{$bo->id}", ['display_name' => 'bin']);
    expect($bo->fresh()->display_name)->toBe('bin (A02)');
    expect($bin->fresh()->display_name)->toBe('Bin');
});

test('sửa tên bé cũng chặn số điện thoại, ngày sinh và tên quá dài', function (string $name) {
    $teacher = teacher();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    [$bin] = (new AddStudents)($classroom, ['Bin']);

    $this->actingAs($teacher)->patch("/classes/{$classroom->id}/students/{$bin->id}", ['display_name' => $name])
        ->assertSessionHasErrors('display_name');

    expect($bin->fresh()->display_name)->toBe('Bin');
})->with(['', '0912345678', '05/03/2019', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa']);

test('xóa bé phải xóa luôn kết quả của bé, kết quả bé khác giữ nguyên', function () {
    $teacher = teacher();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    [$bin, $bo] = (new AddStudents)($classroom, ['Bin', 'Bơ']);
    $assignment = Assignment::factory()->create(['classroom_id' => $classroom->id]);

    $binAttempt = Attempt::factory()->create(['assignment_id' => $assignment->id, 'student_id' => $bin->id]);
    $boAttempt = Attempt::factory()->create(['assignment_id' => $assignment->id, 'student_id' => $bo->id]);
    AttemptAnswer::factory()->count(3)->create(['attempt_id' => $binAttempt->id]);
    AttemptAnswer::factory()->count(2)->create(['attempt_id' => $boAttempt->id]);

    $this->actingAs($teacher)->delete("/classes/{$classroom->id}/students/{$bin->id}")->assertRedirect();

    expect(Student::query()->find($bin->id))->toBeNull()
        ->and(Attempt::query()->where('student_id', $bin->id)->exists())->toBeFalse()
        ->and(AttemptAnswer::query()->where('attempt_id', $binAttempt->id)->exists())->toBeFalse()
        ->and(Attempt::query()->find($boAttempt->id))->not->toBeNull()
        ->and(AttemptAnswer::query()->where('attempt_id', $boAttempt->id)->count())->toBe(2);
});

test('cô sửa và xóa lớp', function () {
    $teacher = teacher();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id, 'name' => 'Cũ']);
    (new AddStudents)($classroom, ['Bin']);

    $this->actingAs($teacher)->patch("/classes/{$classroom->id}", ['name' => 'Lớp Chồi', 'age_band' => '2_4'])
        ->assertSessionHasNoErrors();
    expect($classroom->fresh()->name)->toBe('Lớp Chồi')->and($classroom->fresh()->age_band->value)->toBe('2_4');

    $this->actingAs($teacher)->patch("/classes/{$classroom->id}", ['name' => '', 'age_band' => '2_4'])->assertSessionHasErrors('name');

    $this->actingAs($teacher)->delete("/classes/{$classroom->id}")->assertRedirect(route('classes.index', absolute: false));
    expect(Classroom::query()->count())->toBe(0)->and(Student::query()->count())->toBe(0);
});

// --- Quyền: cô chỉ thấy lớp của mình --------------------------------------

test('cô A không xem, sửa, xóa được lớp của cô B', function () {
    $teacherA = teacher();
    $classroom = Classroom::factory()->create(['teacher_id' => teacher()->id, 'name' => 'Lớp của B']);
    [$bin] = (new AddStudents)($classroom, ['Bin']);

    $this->actingAs($teacherA);

    $this->get("/classes/{$classroom->id}")->assertNotFound();
    $this->get("/classes/{$classroom->id}/students/create")->assertNotFound();
    $this->patch("/classes/{$classroom->id}", ['name' => 'Chiếm lớp', 'age_band' => '2_4'])->assertNotFound();
    $this->delete("/classes/{$classroom->id}")->assertNotFound();
    $this->post("/classes/{$classroom->id}/students", ['students' => 'Bé lạ'])->assertNotFound();
    // Lỗi validate không được lộ ra trước khi kiểm quyền.
    $this->post("/classes/{$classroom->id}/students", ['students' => '0912345678'])->assertNotFound();
    $this->patch("/classes/{$classroom->id}/students/{$bin->id}", ['display_name' => 'Đổi tên'])->assertNotFound();
    $this->delete("/classes/{$classroom->id}/students/{$bin->id}")->assertNotFound();

    expect($classroom->fresh()->name)->toBe('Lớp của B')
        ->and($classroom->students()->count())->toBe(1)
        ->and($bin->fresh()->display_name)->toBe('Bin');
});

test('bé của lớp khác không đụng được qua lớp của mình', function () {
    $teacher = teacher();
    $mine = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    $other = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    [$kid] = (new AddStudents)($other, ['Bin']);

    $this->actingAs($teacher)->patch("/classes/{$mine->id}/students/{$kid->id}", ['display_name' => 'Đổi'])->assertNotFound();
    $this->actingAs($teacher)->delete("/classes/{$mine->id}/students/{$kid->id}")->assertNotFound();

    expect($kid->fresh()->display_name)->toBe('Bin');
});

test('danh sách lớp chỉ có lớp của mình', function () {
    $teacher = teacher();
    Classroom::factory()->create(['teacher_id' => $teacher->id, 'name' => 'Lớp của tôi']);
    Classroom::factory()->create(['teacher_id' => teacher()->id, 'name' => 'Lớp người khác']);

    $this->actingAs($teacher)->get('/classes')->assertInertia(fn ($page) => $page
        ->component('classes/index')
        ->has('classrooms', 1)
        ->where('classrooms.0.name', 'Lớp của tôi'));
});

test('khách và cô chưa xác nhận email bị chặn khỏi các trang lớp', function (string $path) {
    $this->get($path)->assertRedirect(route('login', absolute: false));

    $this->actingAs(User::factory()->unverified()->create())->get($path)
        ->assertRedirect(route('verification.notice', absolute: false));
})->with(['/classes', '/classes/create']);

// --- Trang B2, B3, B4 -------------------------------------------------------

test('B4 và B3 hiện đúng dữ liệu', function () {
    $teacher = teacher();
    $this->actingAs($teacher)->get('/classes/create')->assertInertia(fn ($page) => $page
        ->component('classes/create')
        ->where('ageBands', ['2_4', '5_7', '8_10']));

    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    (new AddStudents)($classroom, ['Bin', 'Bơ']);

    $this->get("/classes/{$classroom->id}")->assertInertia(fn ($page) => $page
        ->component('classes/show')
        ->has('students', 2)
        ->where('students.0.display_name', 'Bin')
        ->where('students.0.played', 0)
        ->where('students.0.average_percent', null)
        ->where('students.0.last_played_at', null)
        ->where('assigned_count', 0));
});

test('B3 tổng hợp bài đã chơi, điểm trung bình và lần chơi cuối của từng bé', function () {
    $teacher = teacher();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    [$bin, $bo] = (new AddStudents)($classroom, ['Bin', 'Bơ']);
    $first = Assignment::factory()->create(['classroom_id' => $classroom->id]);
    $second = Assignment::factory()->create(['classroom_id' => $classroom->id]);
    Assignment::factory()->revoked()->create(['classroom_id' => $classroom->id]); // đã thu hồi: không tính

    Attempt::factory()->create(['assignment_id' => $first->id, 'student_id' => $bin->id, 'score' => 10, 'total' => 10]);
    Attempt::factory()->create(['assignment_id' => $second->id, 'student_id' => $bin->id, 'score' => 6, 'total' => 10]);
    Attempt::factory()->create(['assignment_id' => $first->id, 'student_id' => $bo->id, 'score' => 5, 'total' => 10, 'finished_at' => null]);

    $this->actingAs($teacher)->get("/classes/{$classroom->id}")->assertInertia(fn ($page) => $page
        ->where('assigned_count', 2)
        ->where('students.0.played', 2)
        ->where('students.0.average_percent', 80)
        ->where('students.0.last_played_at', fn ($v) => $v !== null)
        ->where('students.1.played', 0) // lượt chưa xong không tính
        ->where('students.1.average_percent', null)
        ->has('assignments', 3)
        ->where('assignments.2.played', 1)
        ->where('assignments.2.total', 2));
});

test('trang B3 không đưa tên bé vào URL', function () {
    $teacher = teacher();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    (new AddStudents)($classroom, ['Bảo An']);

    $this->actingAs($teacher)->get("/classes/{$classroom->id}")->assertOk();

    expect(route('classes.students.update', [$classroom, Student::query()->sole()]))->not->toContain('Bảo');
});

// --- Tổng quan B1 -----------------------------------------------------------

test('B1 trống cho cô mới: các số bằng 0, không có bài và không có từ hay nhầm', function () {
    $this->actingAs(teacher())->get('/dashboard')->assertInertia(fn ($page) => $page
        ->component('dashboard')
        ->where('stats', ['classes' => 0, 'open_assignments' => 0, 'students_played_this_week' => 0, 'drafts' => 0])
        ->where('assignments', [])
        ->where('confused_words', []));
});

test('B1 đếm thật từ DB và chỉ tính dữ liệu của cô', function () {
    $teacher = teacher();
    $other = teacher();

    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id, 'name' => 'Lớp A']);
    Classroom::factory()->create(['teacher_id' => $teacher->id, 'archived_at' => now()]); // lưu trữ: không tính
    Classroom::factory()->create(['teacher_id' => $other->id]);
    [$bin, $bo] = (new AddStudents)($classroom, ['Bin', 'Bơ', 'Cún']);

    Activity::factory()->count(2)->create(['owner_id' => $teacher->id]); // nháp
    Activity::factory()->create(['owner_id' => $teacher->id, 'status' => 'published']);
    Activity::factory()->create(['owner_id' => $other->id]);

    $open = Assignment::factory()->create(['classroom_id' => $classroom->id, 'due_at' => now()->addDay()]);
    Assignment::factory()->create(['classroom_id' => $classroom->id, 'due_at' => now()->subDay()]); // quá hạn
    Assignment::factory()->revoked()->create(['classroom_id' => $classroom->id]); // thu hồi
    Assignment::factory()->create(); // của lớp khác

    $a1 = Attempt::factory()->create(['assignment_id' => $open->id, 'student_id' => $bin->id]);
    $a1b = Attempt::factory()->create(['assignment_id' => $open->id, 'student_id' => $bin->id]); // cùng bé: đếm một
    Attempt::factory()->create(['assignment_id' => $open->id, 'student_id' => $bo->id]);
    Attempt::factory()->create(['assignment_id' => $open->id, 'student_id' => $bo->id, 'started_at' => now()->subWeeks(3), 'finished_at' => now()->subWeeks(3)]);
    Attempt::factory()->create(); // lớp khác

    $words = Word::factory()->count(3)->create();
    // Từ 0 sai ở hai lượt chơi khác nhau (P1.07: trong MỘT lượt mỗi từ chỉ có một dòng kết quả).
    AttemptAnswer::factory()->create(['attempt_id' => $a1->id, 'word_id' => $words[0]->id, 'is_correct' => false]);
    AttemptAnswer::factory()->create(['attempt_id' => $a1b->id, 'word_id' => $words[0]->id, 'is_correct' => false]);
    AttemptAnswer::factory()->create(['attempt_id' => $a1->id, 'word_id' => $words[1]->id, 'is_correct' => false]);
    AttemptAnswer::factory()->create(['attempt_id' => $a1->id, 'word_id' => $words[2]->id, 'is_correct' => true]);

    $this->actingAs($teacher)->get('/dashboard')->assertInertia(fn ($page) => $page
        ->where('stats.classes', 1)
        ->where('stats.open_assignments', 1)
        ->where('stats.students_played_this_week', 2)
        ->where('stats.drafts', 2)
        ->has('assignments', 1)
        ->where('assignments.0.classroom', 'Lớp A')
        ->where('assignments.0.played', 2)
        ->where('assignments.0.total', 3)
        ->where('confused_words', [$words[0]->headword, $words[1]->headword]));
});

test('các mục thanh bên chưa làm trỏ tới trang Sắp có', function (string $path, string $section) {
    $this->actingAs(teacher())->get($path)->assertInertia(fn ($page) => $page
        ->component('coming-soon')->where('section', $section));
})->with([
    // `/activities` (Bài của tôi) đã làm ở P1.08, xem tests/Feature/Activities.
    ['/assignments', 'assignments'],
]);
