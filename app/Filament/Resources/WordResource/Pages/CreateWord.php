<?php

declare(strict_types=1);

namespace App\Filament\Resources\WordResource\Pages;

use App\Actions\Admin\SaveWord;
use App\Exceptions\ImageNotPublishable;
use App\Filament\Resources\WordResource;
use Filament\Actions;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;

class CreateWord extends CreateRecord
{
    protected static string $resource = WordResource::class;

    public function getTitle(): string
    {
        return __('admin.words.create');
    }

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('back')
                ->label(__('admin.words.back'))
                ->link()
                ->url(WordResource::getUrl('index')),
        ];
    }

    /** Nút Lưu nằm trong form (thẻ Trạng thái), giống màn sửa. */
    protected function getFormActions(): array
    {
        return [];
    }

    protected function handleRecordCreation(array $data): Model
    {
        $image = $data['image'] ?? null;
        $image = is_array($image) ? (array_values($image)[0] ?? null) : $image;

        try {
            return app(SaveWord::class)->handle(null, $data, $image instanceof UploadedFile ? $image : null);
        } catch (ImageNotPublishable $e) {
            Notification::make()->danger()->title(__('admin.notify.not_publishable'))->body(implode(' ', $e->problems))->send();
            $this->halt();
        }
    }

    protected function getCreatedNotificationTitle(): ?string
    {
        return __('admin.words.created');
    }

    protected function getRedirectUrl(): string
    {
        return static::getResource()::getUrl('index');
    }
}
