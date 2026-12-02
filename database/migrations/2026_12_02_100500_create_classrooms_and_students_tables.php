<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('classrooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            $table->string('name', 100);
            $table->string('age_band', 10)->nullable();
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();

            $table->index(['teacher_id', 'archived_at']);
        });

        // BẢO MẬT DỮ LIỆU TRẺ EM: chỉ tên gọi/biệt danh. TUYỆT ĐỐI không thêm cột họ tên đầy đủ,
        // ngày sinh, ảnh, địa chỉ, số điện thoại, vị trí (có test chốt danh sách cột).
        // NGUYÊN TẮC 1: bé không có tài khoản; không có email/mật khẩu ở đây.
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
            $table->string('display_name', 50);
            $table->string('code', 10)->nullable()->comment('Mã nội bộ trong lớp: A01, A02...');
            $table->string('preferred_style', 30)->nullable()->comment('Style bé chọn lần trước');
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();

            $table->unique(['classroom_id', 'code']);
            $table->index(['classroom_id', 'archived_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
        Schema::dropIfExists('classrooms');
    }
};
