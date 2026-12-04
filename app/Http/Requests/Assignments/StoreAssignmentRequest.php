<?php

declare(strict_types=1);

namespace App\Http\Requests\Assignments;

use App\Actions\Assignments\CreateAssignment;
use App\Enums\Accent;
use App\Enums\ActivityStatus;
use App\Enums\SpeechRate;
use App\Enums\VoiceGender;
use App\Models\Activity;
use App\Models\Classroom;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * E1: giao bài. Bài và lớp phải của chính cô: lớp/bài của cô khác báo "không hợp lệ" như id không tồn tại (không lộ gì).
 * "Bé chọn tên trong danh sách lớp" KHÔNG nằm trong form: luôn bật, không tắt được (quyết định đã chốt).
 */
class StoreAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $teacherId = $this->user()?->getKey();

        return [
            'activity_id' => ['required', 'integer', Rule::exists(Activity::class, 'id')
                ->where('owner_id', $teacherId)->where('status', ActivityStatus::Published->value)],
            'classroom_id' => ['required', 'integer', Rule::exists(Classroom::class, 'id')
                ->where('teacher_id', $teacherId)->whereNull('archived_at')],
            'due_date' => ['bail', 'required', 'date_format:Y-m-d', $this->notInThePast()],
            'accent' => ['required', Rule::enum(Accent::class)],
            'voice_gender' => ['required', Rule::enum(VoiceGender::class)],
            'speech_rate' => ['required', Rule::enum(SpeechRate::class)],
            'show_results_to_parent' => ['required', 'boolean'],
            'allow_replay' => ['required', 'boolean'],
            'kid_can_pick_style' => ['required', 'boolean'],
        ];
    }

    /** Hạn không được trước hôm nay (so theo ngày, giờ Việt Nam). */
    private function notInThePast(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if (is_string($value) && CreateAssignment::endOfDay($value)->isPast()) {
                $fail(__('assignments.errors.due_in_past'));
            }
        };
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return __('assignments.attributes');
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'activity_id.required' => __('assignments.errors.activity_required'),
            'activity_id.exists' => __('assignments.errors.activity_required'),
            'classroom_id.required' => __('assignments.errors.classroom_required'),
            'classroom_id.exists' => __('assignments.errors.classroom_required'),
            'due_date.required' => __('assignments.errors.due_required'),
            'due_date.date_format' => __('assignments.errors.due_required'),
        ];
    }
}
