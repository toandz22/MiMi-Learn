<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // 'teacher' | 'admin'. Mặc định teacher: tài khoản đăng ký ở trang cô giáo luôn là cô.
            // Admin chỉ tạo bằng seeder/lệnh artisan (P1.01), không đăng ký được.
            $table->string('role', 20)->default('teacher')->after('password')->index();
            $table->string('school', 150)->nullable()->after('role');
            // Giọng đọc mặc định của cô (màn H1).
            $table->string('default_accent', 10)->default('en-GB')->after('school');
            $table->string('default_voice_gender', 10)->default('female')->after('default_accent');
            $table->string('default_speech_rate', 10)->default('slow')->after('default_voice_gender');
            // Khóa/mở cô giáo ở màn I5.
            $table->timestamp('locked_at')->nullable()->after('default_speech_rate');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
            $table->dropColumn([
                'role',
                'school',
                'default_accent',
                'default_voice_gender',
                'default_speech_rate',
                'locked_at',
            ]);
        });
    }
};
