<?php

declare(strict_types=1);

namespace App\Filament\Resources;

use App\Enums\AgeBand;
use App\Enums\LicenseType;
use App\Enums\MediaType;
use App\Enums\PartOfSpeech;
use App\Enums\WordStatus;
use App\Filament\Resources\WordResource\Pages;
use App\Filament\Support\FiltersTriggerAction;
use App\Filament\Support\Labels;
use App\Models\Topic;
use App\Models\Word;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\HtmlString;

/** I2 (danh sách) và I3 (sửa từ). Chỉ quản lý từ chung (owner_id null). */
class WordResource extends Resource
{
    protected static ?string $model = Word::class;

    protected static ?string $navigationIcon = 'heroicon-o-book-open';

    protected static ?int $navigationSort = 2;

    /** Giá trị của bộ lọc giấy phép cho từ chưa có hình. */
    public const NO_IMAGE = 'none';

    public static function getNavigationLabel(): string
    {
        return __('admin.words.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.words.model');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.words.plural');
    }

    /** Từ chung: không gồm từ riêng của cô giáo. */
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->whereNull('owner_id');
    }

    /** Từ chưa có giọng Anh–Anh (en-GB). Dùng cho bộ lọc, thẻ số và danh sách việc ở I1. */
    public static function withoutBritishVoice(Builder $query): Builder
    {
        return $query->whereDoesntHave('media', fn (Builder $media) => $media
            ->where('media_assets.type', MediaType::Audio)
            ->where('word_media.locale', 'en-GB'));
    }

    /** Từ có hình chính mang giấy phép này; mã `none` = từ chưa có hình chính. */
    public static function withImageLicense(Builder $query, string $license): Builder
    {
        $primaryImage = fn (Builder $media): Builder => $media
            ->where('media_assets.type', MediaType::Image)
            ->where('word_media.is_primary', true);

        if ($license === self::NO_IMAGE) {
            return $query->whereDoesntHave('media', $primaryImage);
        }

        return $query->whereHas('media', fn (Builder $media): Builder => $primaryImage($media)
            ->whereHas('license', fn (Builder $licenses): Builder => $licenses->where('license', $license)));
    }

    public static function form(Form $form): Form
    {
        $imageUploaded = fn (Forms\Get $get): bool => filled($get('image'));

        return $form->schema([
            Forms\Components\Section::make(__('admin.words.form.info'))
                ->columns(2)
                ->schema([
                    Forms\Components\TextInput::make('headword')
                        ->label(__('admin.words.form.headword'))
                        ->required()->maxLength(100),
                    Forms\Components\TextInput::make('ipa_gb')
                        ->label(__('admin.words.form.ipa_gb'))
                        ->maxLength(150),
                    Forms\Components\TextInput::make('meaning_vi')
                        ->label(__('admin.words.form.meaning'))
                        ->required()->maxLength(255),
                    Forms\Components\Select::make('pos')
                        ->label(__('admin.words.form.pos'))
                        ->options(Labels::options(PartOfSpeech::class, 'pos'))
                        ->required()->native(true),
                    Forms\Components\Select::make('topic_id')
                        ->label(__('admin.words.form.topic'))
                        ->options(fn (): array => Topic::query()->orderBy('sort_order')->pluck('name_vi', 'id')->all())
                        ->native(true),
                    Forms\Components\CheckboxList::make('age_bands')
                        ->label(__('admin.words.form.age_bands'))
                        ->options(Labels::options(AgeBand::class, 'age_band'))
                        ->required()->minItems(1)->columns(3),
                ]),

            Forms\Components\Section::make(__('admin.words.form.image'))
                ->columns(2)
                ->schema([
                    Forms\Components\Placeholder::make('image_current')
                        ->label(__('admin.words.form.image_current'))
                        ->columnSpanFull()
                        ->content(function (?Word $record): HtmlString|string {
                            $image = $record?->load('media.license')->primaryImage();

                            return $image === null
                                ? __('admin.words.form.image_none')
                                : new HtmlString('<img src="'.e($image->url()).'" alt="'.e($record->headword).'" class="h-40 w-40 rounded-xl object-contain bg-gray-50 ring-1 ring-gray-200">');
                        }),
                    Forms\Components\FileUpload::make('image')
                        ->label(__('admin.words.form.image_upload'))
                        ->helperText(__('admin.words.form.image_help'))
                        ->columnSpanFull()
                        ->image()
                        ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                        ->maxSize(5120)
                        ->storeFiles(false)
                        ->live(),
                    Forms\Components\Select::make('license')
                        ->label(__('admin.words.form.license'))
                        ->options(Labels::options(LicenseType::class, 'license'))
                        ->native(true)
                        ->live()
                        ->required($imageUploaded)
                        ->afterStateUpdated(function (Forms\Set $set, ?string $state): void {
                            if (in_array($state, [LicenseType::CcBy->value, LicenseType::CcBySa->value], true)) {
                                $set('attribution_required', true);
                            }
                        }),
                    Forms\Components\TextInput::make('source_url')
                        ->label(__('admin.words.form.source_url'))
                        ->url()->maxLength(2048),
                    Forms\Components\TextInput::make('author')
                        ->label(__('admin.words.form.author'))
                        ->maxLength(200),
                    Forms\Components\Checkbox::make('attribution_required')
                        ->label(__('admin.words.form.attribution')),
                ]),

            Forms\Components\Section::make(__('admin.words.form.voice'))
                ->columns(2)
                ->schema([
                    Forms\Components\Placeholder::make('voice_gb')
                        ->label(__('admin.words.form.voice_gb'))
                        ->content(fn (?Word $record): string => $record?->load('media')->hasVoice('en-GB')
                            ? __('admin.words.voice_yes') : __('admin.words.voice_no')),
                    Forms\Components\Placeholder::make('voice_us')
                        ->label(__('admin.words.form.voice_us'))
                        ->content(fn (?Word $record): string => $record?->load('media')->hasVoice('en-US')
                            ? __('admin.words.voice_yes') : __('admin.words.voice_no')),
                    Forms\Components\Placeholder::make('voice_note')
                        ->hiddenLabel()->columnSpanFull()
                        ->content(__('admin.words.form.voice_note')),
                ]),

            Forms\Components\Section::make(__('admin.words.form.status'))
                ->schema([
                    Forms\Components\Select::make('status')
                        ->label(__('admin.words.form.status'))
                        ->options(Labels::options(WordStatus::class, 'word_status'))
                        ->default(WordStatus::PendingReview->value)
                        ->required()->native(true),
                    Forms\Components\Placeholder::make('rejection')
                        ->label(__('admin.words.form.rejection'))
                        ->visible(fn (?Word $record): bool => filled($record?->image_rejection_reason))
                        ->content(fn (?Word $record): string => (string) $record?->image_rejection_reason),
                ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query): Builder => $query->with('media.license'))
            ->description(__('admin.words.footer'))
            ->searchPlaceholder(__('admin.words.search'))
            ->filtersTriggerAction(fn (Table $table) => FiltersTriggerAction::forTable($table))
            ->defaultSort('headword')
            ->columns([
                Tables\Columns\ImageColumn::make('image')
                    ->label(__('admin.words.columns.image'))
                    ->getStateUsing(fn (Word $record): ?string => $record->primaryImage()?->url())
                    ->square()->size(48),
                Tables\Columns\TextColumn::make('headword')
                    ->label(__('admin.words.columns.headword'))
                    ->searchable()->sortable()->weight('bold'),
                Tables\Columns\TextColumn::make('ipa_gb')
                    ->label(__('admin.words.columns.ipa')),
                Tables\Columns\TextColumn::make('meaning_vi')
                    ->label(__('admin.words.columns.meaning'))
                    ->searchable(),
                Tables\Columns\TextColumn::make('voice_gb')
                    ->label(__('admin.words.columns.voice_gb'))
                    ->badge()
                    ->getStateUsing(fn (Word $record): string => $record->hasVoice('en-GB')
                        ? __('admin.words.voice_yes') : __('admin.words.voice_no'))
                    ->color(fn (string $state): string => $state === __('admin.words.voice_yes') ? 'success' : 'gray'),
                Tables\Columns\TextColumn::make('license')
                    ->label(__('admin.words.columns.license'))
                    ->getStateUsing(fn (Word $record): string => $record->primaryImage() === null
                        ? __('admin.words.no_image')
                        : Labels::of($record->primaryImage()->license->license, 'license_short'))
                    ->color(fn (Word $record): string => $record->primaryImage()?->license->clarityProblems() === [] ? 'gray' : 'warning'),
                Tables\Columns\TextColumn::make('status')
                    ->label(__('admin.words.columns.status'))
                    ->badge()
                    ->formatStateUsing(fn (WordStatus $state): string => Labels::of($state, 'word_status'))
                    ->color(fn (WordStatus $state): string => match ($state) {
                        WordStatus::Approved => 'success',
                        WordStatus::PendingReview => 'warning',
                        WordStatus::NeedsFix => 'danger',
                        WordStatus::Hidden => 'gray',
                    }),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->label(__('admin.words.filters.status'))
                    ->options(Labels::options(WordStatus::class, 'word_status'))
                    ->native(true),
                Tables\Filters\SelectFilter::make('license')
                    ->label(__('admin.words.filters.license'))
                    ->options([
                        ...Labels::options(LicenseType::class, 'license'),
                        self::NO_IMAGE => __('admin.words.no_image'),
                    ])
                    ->native(true)
                    ->query(fn (Builder $query, array $data): Builder => filled($data['value'] ?? null)
                        ? self::withImageLicense($query, (string) $data['value'])
                        : $query),
                Tables\Filters\SelectFilter::make('topic_id')
                    ->label(__('admin.words.filters.topic'))
                    ->options(fn (): array => Topic::query()->orderBy('sort_order')->pluck('name_vi', 'id')->all())
                    ->native(true),
                Tables\Filters\Filter::make('no_voice')
                    ->label(__('admin.words.filter_no_voice'))
                    ->toggle()
                    ->query(fn (Builder $query): Builder => self::withoutBritishVoice($query)),
            ])
            ->actions([
                Tables\Actions\EditAction::make()->label(__('admin.words.edit')),
            ])
            ->paginated([25, 50, 100]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListWords::route('/'),
            'create' => Pages\CreateWord::route('/create'),
            'edit' => Pages\EditWord::route('/{record}/edit'),
        ];
    }
}
