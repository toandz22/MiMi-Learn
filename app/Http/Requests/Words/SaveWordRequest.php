<?php

declare(strict_types=1);

namespace App\Http\Requests\Words;

use App\Actions\Media\StoreWordImage;
use App\Enums\AgeBand;
use App\Enums\PartOfSpeech;
use App\Models\Unit;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;

/**
 * Thêm hoặc sửa từ riêng của cô (C6). Quyền do WordPolicy kiểm ở controller.
 * Ảnh tải lên: bắt buộc tích "Tôi được phép dùng ảnh tải lên này" (thiếu thì không lưu gì cả).
 */
class SaveWordRequest extends FormRequest
{
    public const MAX_IMAGE_KB = 10 * 1024;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        // Ô trống gửi chuỗi rỗng; gom khoảng trắng đầu/cuối cho từ, nghĩa, câu ví dụ.
        $trim = fn (mixed $value): mixed => is_string($value) ? trim(preg_replace('/\s+/u', ' ', $value) ?? $value) : $value;

        $this->merge(array_map(
            $trim,
            $this->only(['headword', 'ipa_gb', 'meaning_vi', 'example_sentence', 'example_vi']),
        ));
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $unitIds = Unit::query()
            ->where(fn ($q) => $q->whereNull('owner_id')->orWhere('owner_id', $this->user()->getKey()))
            ->pluck('id');

        return [
            // Chữ cái (mọi ngôn ngữ), số, khoảng trắng, dấu nháy, gạch nối, chấm: "ice cream", "T-shirt", "Mr."
            'headword' => ['required', 'string', 'max:100', "regex:/^[\p{L}\p{N}][\p{L}\p{N} '’.\-]*$/u"],
            'pos' => ['required', Rule::enum(PartOfSpeech::class)],
            'ipa_gb' => ['nullable', 'string', 'max:150'],
            'meaning_vi' => ['required', 'string', 'max:255'],
            'example_sentence' => ['nullable', 'string', 'max:255'],
            'example_vi' => ['nullable', 'string', 'max:255'],
            'topic_id' => ['required', 'integer', Rule::exists('topics', 'id')],
            'unit_id' => ['nullable', 'integer', Rule::in($unitIds)],
            'age_bands' => ['required', 'array', 'min:1'],
            'age_bands.*' => ['distinct', Rule::enum(AgeBand::class)],
            'image' => [
                'nullable',
                'file',
                'max:'.self::MAX_IMAGE_KB,
                'mimes:jpg,jpeg,png,webp',
                // Chặn ảnh quá nhiều điểm ảnh ngay khi tải lên (đỡ lỗi chỉ lộ ra trong queue).
                function (string $attribute, mixed $value, \Closure $fail): void {
                    $size = $value instanceof UploadedFile ? @getimagesize($value->getRealPath()) : false;

                    if ($size === false) {
                        $fail(__('words.image.invalid'));
                    } elseif ($size[0] * $size[1] > StoreWordImage::MAX_PIXELS) {
                        $fail(__('words.image.too_many_pixels'));
                    }
                },
            ],
            // Có ảnh thì phải tích xác nhận bản quyền; không có ảnh thì ô này bỏ qua.
            'image_confirmed' => $this->hasFile('image') ? ['accepted'] : ['nullable'],
        ];
    }

    public function attributes(): array
    {
        return __('words.attributes');
    }

    public function messages(): array
    {
        return [
            'image.max' => __('words.image.too_large'),
            'image.mimes' => __('words.image.invalid'),
            'image.file' => __('words.image.upload_failed'),
            'image.uploaded' => __('words.image.upload_failed'),
            'image_confirmed.accepted' => __('words.image.confirm_required'),
            'headword.regex' => 'Từ tiếng Anh chỉ gồm chữ, số, khoảng trắng, dấu nháy, gạch nối và dấu chấm.',
            'age_bands.required' => 'Cô chọn ít nhất một nhóm tuổi.',
            'age_bands.min' => 'Cô chọn ít nhất một nhóm tuổi.',
        ];
    }
}
