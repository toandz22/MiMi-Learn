<?php

declare(strict_types=1);

namespace App\Support\Words;

use App\Enums\AgeBand;
use App\Models\Topic;
use App\Models\Unit;
use App\Models\User;

/** Các lựa chọn cho bộ lọc và form từ vựng (C1, C6 và bước chọn từ của trình tạo bài). */
class WordFilterOptions
{
    /** @return list<array{value: string, label: string}> */
    public static function topics(): array
    {
        return Topic::query()->orderBy('sort_order')->orderBy('name_vi')->get(['id', 'name_vi'])
            ->map(fn (Topic $t): array => ['value' => (string) $t->getKey(), 'label' => $t->name_vi])->values()->all();
    }

    /** @return list<array{value: string, label: string}> */
    public static function units(User $user): array
    {
        return Unit::query()
            ->where(fn ($q) => $q->whereNull('owner_id')->orWhere('owner_id', $user->getKey()))
            ->orderBy('curriculum')->orderBy('sort_order')->orderBy('name')->get(['id', 'curriculum', 'name'])
            ->map(fn (Unit $u): array => [
                'value' => (string) $u->getKey(),
                'label' => filled($u->curriculum) ? "{$u->curriculum}: {$u->name}" : $u->name,
            ])->values()->all();
    }

    /** @return list<string> */
    public static function ages(): array
    {
        return array_map(fn (AgeBand $band): string => $band->value, AgeBand::cases());
    }
}
