<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Lượt chơi của bé. Trỏ BẢN CHỤP (activity_snapshot_id), không có cột activity_id.
        Schema::create('attempts', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('assignment_id');
            $table->unsignedBigInteger('activity_snapshot_id');
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete(); // xóa bé = xóa kết quả
            $table->string('play_mode', 20)->default('parent_link');
            $table->timestamp('started_at');
            $table->timestamp('finished_at')->nullable();
            $table->unsignedSmallInteger('score')->nullable();
            $table->unsignedSmallInteger('total')->nullable();
            $table->unsignedInteger('duration_sec')->nullable();
            // Máy khách sinh một khóa mỗi lượt chơi; gửi lại khi mất mạng không tạo lượt trùng.
            $table->string('idempotency_key', 64)->unique();
            $table->timestamps();

            // Khóa ngoại kép: (assignment, snapshot) phải đúng cặp đã giao ở assignments.
            $table->foreign(['assignment_id', 'activity_snapshot_id'])
                ->references(['id', 'activity_snapshot_id'])
                ->on('assignments')
                ->cascadeOnDelete();

            $table->index('activity_snapshot_id');
            $table->index(['assignment_id', 'student_id']);
            $table->index(['student_id', 'finished_at']);
        });

        // Kết quả theo từng từ (nguồn của "tỷ lệ đúng theo từ" ở E4 và "từ nên ôn thêm").
        Schema::create('attempt_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attempt_id')->constrained('attempts')->cascadeOnDelete();
            // Từ bị xóa thì giữ lại câu trả lời (tên từ vẫn còn trong snapshot).
            $table->foreignId('word_id')->nullable()->constrained('words')->nullOnDelete();
            $table->string('game_code', 10); // N1, M1, M6...
            $table->string('chosen', 255)->nullable();
            $table->boolean('is_correct');
            $table->unsignedTinyInteger('tries')->default(1);
            $table->timestamps();

            $table->index('attempt_id');
            $table->index(['word_id', 'is_correct']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attempt_answers');
        Schema::dropIfExists('attempts');
    }
};
