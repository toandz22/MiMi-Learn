<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Nhóm tuổi cô thường dạy (A5 bước 1), mảng JSON các giá trị của AgeBand: ["5_7","8_10"].
            $table->json('preferred_age_bands')->nullable()->after('school');
            // Lúc cô làm quen xong (A5). NULL = chưa làm quen: vào khu cô sẽ bị chuyển tới /onboarding.
            $table->timestamp('onboarded_at')->nullable()->after('locked_at');
        });

        // Tài khoản có từ trước P1.02 không phải làm quen lại.
        DB::table('users')->update(['onboarded_at' => now()]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['preferred_age_bands', 'onboarded_at']);
        });
    }
};
