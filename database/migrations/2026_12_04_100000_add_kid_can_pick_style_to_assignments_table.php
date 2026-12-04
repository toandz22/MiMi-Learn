<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('assignments', function (Blueprint $table) {
            // E1 "Cho bé chọn phong cách": cờ của LẦN GIAO, đè lên cờ của bài trong bản chụp (bản chụp không sửa được).
            // Tắt thì mọi bé chơi style mặc định của bài; bật thì bé chọn trong tập style cô đã bật ở D6.
            $table->boolean('kid_can_pick_style')->default(true)->after('show_results_to_parent');
        });
    }

    public function down(): void
    {
        Schema::table('assignments', function (Blueprint $table) {
            $table->dropColumn('kid_can_pick_style');
        });
    }
};
