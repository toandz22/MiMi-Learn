<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** Chỉ dữ liệu demo. DemoSeeder tự từ chối chạy ở production. */
    public function run(): void
    {
        $this->call([
            WordSeeder::class,
            DemoSeeder::class,
        ]);
    }
}
