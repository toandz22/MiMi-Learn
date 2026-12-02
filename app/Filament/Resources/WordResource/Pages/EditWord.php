<?php

declare(strict_types=1);

namespace App\Filament\Resources\WordResource\Pages;

use App\Actions\Admin\RejectWordImage;
use App\Actions\Admin\SaveWord;
use App\Enums\WordStatus;
use App\Exceptions\ImageNotPublishable;
use App\Filament\Resources\WordResource;
use App\Models\Word;
use Filament\Actions;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;

/** I3. Admin: sửa từ, hình, giấy phép; Duyệt và công khai; Từ chối hình. */
class EditWord extends EditRecord
{
    protected static string $resource = WordResource::class;

    public function getTitle(): string
    {
        return __('admin.words.edit_title', ['word' => $this->record->headword]);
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

    /** "Từ chối hình": ghi lý do, từ về `Cần sửa`. Gọi từ nút trong form (WordResource::form). */
    public function rejectImage(string $reason): void
    {
        app(RejectWordImage::class)->handle($this->record, $reason);
        $this->refreshFormData(['status', 'rejection']);
        Notification::make()->success()->title(__('admin.notify.rejected'))->send();
    }

    protected function mutateFormDataBeforeFill(array $data): array
    {
        $image = $this->record->load('media.license')->primaryImage();
        $license = $image?->license;

        return [
            ...$data,
            'status' => $this->record->status->value,
            'age_bands' => $this->record->age_bands?->map(fn ($band) => $band->value)->all() ?? [],
            'license' => $license?->license->value,
            'source_url' => $license?->source_url,
            'author' => $license?->author,
            'attribution_required' => (bool) $license?->attribution_required,
        ];
    }

    protected function handleRecordUpdate(Model $record, array $data): Model
    {
        $image = $data['image'] ?? null;
        $image = is_array($image) ? (array_values($image)[0] ?? null) : $image;

        try {
            return app(SaveWord::class)->handle($record, $data, $image instanceof UploadedFile ? $image : null);
        } catch (ImageNotPublishable $e) {
            $this->data['status'] = $record->status->value;
            Notification::make()->danger()->title(__('admin.notify.not_publishable'))->body(implode(' ', $e->problems))->persistent()->send();
            $this->halt();
        }
    }

    /** "Duyệt và công khai": lưu những gì đang sửa trên màn rồi đặt trạng thái Đã duyệt (qua cùng kiểm tra giấy phép). */
    public function approve(): void
    {
        $this->data['status'] = WordStatus::Approved->value;
        $this->save(shouldRedirect: false, shouldSendSavedNotification: false);

        /** @var Word $word */
        $word = $this->record->refresh();
        if ($word->status === WordStatus::Approved) {
            Notification::make()->success()->title(__('admin.notify.approved'))->send();
        }
    }

    protected function getSavedNotificationTitle(): ?string
    {
        return __('admin.words.saved');
    }

    /** Các nút Lưu, Duyệt, Từ chối nằm trong thẻ Trạng thái của form (thiết kế I3). */
    protected function getFormActions(): array
    {
        return [];
    }

    protected function getRedirectUrl(): ?string
    {
        return null;
    }
}
