import { ImageOff, LoaderCircle } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { Badge, Button, Checkbox } from '@/components/mimi';
import { lang } from '@/lang';
import { ACCEPTED_IMAGE_TYPES, checkImageFile, prepareImage } from '@/lib/prepare-image';

import { type ImageState } from './types';

const t = lang.words.form.image;

type Props = {
    /** Ảnh cô vừa chọn (chưa lưu). */
    file: File | null;
    onFileChange: (file: File | null) => void;
    confirmed: boolean;
    onConfirmedChange: (confirmed: boolean) => void;
    /** Lỗi từ máy chủ hoặc kiểm tra trước khi gửi. */
    fileError?: string;
    confirmError?: string;
    /** Ảnh đang có của từ (khi sửa). */
    currentImageUrl?: string | null;
    currentState?: ImageState | null;
};

/**
 * C6, nhóm "Hình": khung ảnh (Chưa có hình / Đã có hình / Đang xử lý ảnh / Xử lý ảnh lỗi), nút `Tải ảnh lên`,
 * hộp kiểm "Tôi được phép dùng ảnh tải lên này" (bắt buộc khi có ảnh mới). `Tìm ảnh miễn phí` là Phase 2 (C7).
 */
export function WordImageField({ file, onFileChange, confirmed, onConfirmedChange, fileError, confirmError, currentImageUrl, currentState }: Props) {
    const inputId = useId();
    const input = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [preparing, setPreparing] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);

    // Địa chỉ xem trước tạo từ tệp đã chọn; thu hồi khi đổi ảnh hoặc rời màn.
    useEffect(() => {
        if (!file) {
            setPreview(null);

            return;
        }
        const url = URL.createObjectURL(file);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    async function pick(files: FileList | null) {
        const chosen = files?.[0];
        if (input.current) input.current.value = '';
        if (!chosen) return;

        setLocalError(null);
        const problem = checkImageFile(chosen);
        // Ảnh chụp điện thoại có thể quá 10 MB gốc nhưng thu nhỏ được: chỉ chặn loại sai ngay, dung lượng kiểm sau khi chuẩn bị.
        if (problem === 'badType') {
            setLocalError(t.badType);

            return;
        }

        setPreparing(true);
        const prepared = await prepareImage(chosen);
        setPreparing(false);

        if (checkImageFile(prepared) === 'tooLarge') {
            setLocalError(t.tooLarge);

            return;
        }
        onFileChange(prepared);
    }

    const shownUrl = preview ?? currentImageUrl ?? null;
    const state = file ? 'ready' : currentState === 'processing' ? 'processing' : currentState === 'failed' ? 'failed' : shownUrl ? 'ready' : 'empty';
    const error = localError ?? fileError;

    return (
        <div className="grid gap-5 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
            <div
                data-state={state}
                className="rounded-mimi-field border-mimi-pink-border bg-mimi-pink-50 relative flex aspect-square w-full max-w-60 items-center justify-center overflow-hidden border-2 border-dashed"
            >
                {shownUrl ? (
                    <img src={shownUrl} alt={file ? t.previewAlt : t.currentAlt} className="size-full object-cover" />
                ) : (
                    <span className="text-mimi-text-muted flex flex-col items-center gap-2 px-3 text-center text-base font-bold">
                        {state === 'processing' ? (
                            <LoaderCircle aria-hidden="true" className="size-10 animate-spin" />
                        ) : (
                            <ImageOff aria-hidden="true" className="size-10" />
                        )}
                        {state === 'processing' ? t.processing : state === 'failed' ? t.failed : t.empty}
                    </span>
                )}
            </div>

            <div className="flex min-w-0 flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2" aria-live="polite">
                    {state === 'ready' && <Badge tone="teal">{t.ready}</Badge>}
                    {state === 'empty' && <Badge tone="neutral">{t.empty}</Badge>}
                    {state === 'processing' && <Badge tone="neutral">{t.processing}</Badge>}
                    {state === 'failed' && <Badge tone="wrong">{t.failed}</Badge>}
                    {preparing && <span className="text-mimi-text-muted text-sm">{t.preparing}</span>}
                </div>
                {state === 'processing' && <p className="text-mimi-text-muted text-sm">{t.processingNote}</p>}
                {state === 'failed' && <p className="text-mimi-wrong-ink text-sm font-bold">{t.failedNote}</p>}

                <div className="flex flex-wrap gap-3">
                    <input
                        ref={input}
                        id={inputId}
                        type="file"
                        accept={ACCEPTED_IMAGE_TYPES.join(',')}
                        className="sr-only"
                        tabIndex={-1}
                        aria-hidden="true"
                        onChange={(event) => void pick(event.target.files)}
                    />
                    <Button type="button" variant="secondary" size="md" disabled={preparing} onClick={() => input.current?.click()}>
                        {file || currentImageUrl ? t.replace : t.upload}
                    </Button>
                    {file && (
                        <Button type="button" variant="outline" size="md" onClick={() => onFileChange(null)}>
                            {t.remove}
                        </Button>
                    )}
                    {/* Tìm ảnh miễn phí (C7) thuộc Phase 2 (P2.01). */}
                    <Button type="button" variant="outline" size="md" disabled>
                        {t.search}
                        <Badge tone="pink">{lang.words.comingSoon}</Badge>
                    </Button>
                </div>

                {error && (
                    <p role="alert" className="text-mimi-wrong-ink text-sm font-bold">
                        {error}
                    </p>
                )}

                {file && (
                    <Checkbox
                        label={t.confirm}
                        checked={confirmed}
                        onChange={(event) => onConfirmedChange(event.target.checked)}
                        error={confirmError}
                    />
                )}

                <p className="text-mimi-text-muted text-sm">{t.note}</p>
                {file && <p className="text-mimi-text-muted text-sm">{t.squareNote}</p>}
            </div>
        </div>
    );
}
