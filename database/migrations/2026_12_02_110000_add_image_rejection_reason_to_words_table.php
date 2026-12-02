<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // P1.14 (màn I3): "Từ chối hình" ghi lý do và trả từ về trạng thái needs_fix.
        Schema::table('words', function (Blueprint $table) {
            $table->text('image_rejection_reason')->nullable()->after('visibility');
        });
    }

    public function down(): void
    {
        Schema::table('words', function (Blueprint $table) {
            $table->dropColumn('image_rejection_reason');
        });
    }
};
