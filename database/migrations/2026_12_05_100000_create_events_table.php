<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Sự kiện đo lường (P1.15, docs/events.md). BẢO MẬT DỮ LIỆU TRẺ EM: chỉ id nội bộ và máy rút gọn.
        // TUYỆT ĐỐI không thêm cột tên bé, token, IP, user agent gốc (có test chốt danh sách cột).
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('name', 30);
            $table->foreignId('assignment_id')->nullable()->constrained('assignments')->nullOnDelete();
            $table->foreignId('classroom_id')->nullable()->constrained('classrooms')->nullOnDelete();
            // Xóa bé thì xóa sự kiện của bé (CLAUDE.md: bảo mật dữ liệu trẻ em).
            $table->foreignId('student_id')->nullable()->constrained('students')->cascadeOnDelete();
            $table->foreignId('attempt_id')->nullable()->constrained('attempts')->nullOnDelete();
            $table->string('device_os', 10);
            $table->string('device_browser', 10);
            $table->string('device_type', 10);
            $table->json('props')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['name', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
