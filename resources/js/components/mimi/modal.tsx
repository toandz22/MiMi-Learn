import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { type ReactNode } from 'react';

import { cn } from '@/lib/utils';
import { mimiLabels } from './labels';

export type ModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    /** Hàng nút ở cuối (vd. Hủy / Xác nhận). */
    footer?: ReactNode;
    closeLabel?: string;
    className?: string;
    children?: ReactNode;
};

/**
 * Hộp thoại. Dựa trên Radix Dialog nên có sẵn: khóa focus trong hộp, Esc để đóng,
 * trả focus về nút mở, aria-modal. Tiêu đề bắt buộc (để trình đọc màn hình đọc được).
 */
export function Modal({ open, onOpenChange, title, description, footer, closeLabel = mimiLabels.close, className, children }: ModalProps) {
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="bg-mimi-ink/55 data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-50" />
                <Dialog.Content
                    className={cn(
                        'fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto',
                        'rounded-mimi-modal border-mimi-pink-border text-mimi-text shadow-mimi-pop border-4 bg-white p-6 sm:p-8',
                        'data-[state=open]:animate-mimi-enter',
                        className,
                    )}
                >
                    <Dialog.Title className="text-mimi-text pr-12 text-2xl font-extrabold">{title}</Dialog.Title>
                    {description ? (
                        <Dialog.Description className="text-mimi-text-muted mt-2 text-base">{description}</Dialog.Description>
                    ) : (
                        <Dialog.Description className="sr-only">{title}</Dialog.Description>
                    )}
                    {children && <div className="mt-5">{children}</div>}
                    {footer && <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{footer}</div>}
                    <Dialog.Close
                        aria-label={closeLabel}
                        className="mimi-focus bg-mimi-pink-50 text-mimi-ink hover:bg-mimi-pink-border absolute top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-full"
                    >
                        <X aria-hidden="true" className="size-5" strokeWidth={3} />
                    </Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
