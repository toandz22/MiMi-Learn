<?php

declare(strict_types=1);

namespace App\Filament\Widgets;

use App\Filament\Resources\WordResource;
use Filament\Widgets\Widget;

/** I1: bảng "Việc cần làm" (việc, loại, nút Mở). Chỉ liệt kê việc có thật (số lượng > 0). */
class AdminTodoList extends Widget
{
    protected static string $view = 'filament.widgets.admin-todo-list';

    protected static ?int $sort = 2;

    protected int|string|array $columnSpan = 'full';

    /** @return list<array{label: string, type: string, kind: string, url: string}> */
    public function getTasks(): array
    {
        $tasks = [];

        if (($pending = AdminStats::pendingImages()) > 0) {
            $tasks[] = [
                'label' => __('admin.dashboard.todo.review_images', ['count' => $pending]),
                'type' => __('admin.dashboard.todo.type_image'),
                'kind' => 'image',
                'url' => WordResource::getUrl('index', ['activeTab' => 'pending']),
            ];
        }

        if (($noVoice = AdminStats::wordsWithoutVoice()) > 0) {
            $tasks[] = [
                'label' => __('admin.dashboard.todo.create_voices', ['count' => $noVoice]),
                'type' => __('admin.dashboard.todo.type_audio'),
                'kind' => 'audio',
                'url' => WordResource::getUrl('index', ['tableFilters' => ['no_voice' => ['isActive' => true]]]),
            ];
        }

        return $tasks;
    }
}
