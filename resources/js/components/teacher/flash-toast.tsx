import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

import { useToast } from '@/components/mimi';
import { type SharedData } from '@/types';

/** Hiện thông báo một lần (->with('success', ...) ở server) bằng toast của design system. */
export function FlashToast() {
    const { flash } = usePage<SharedData>().props;
    const { toast } = useToast();
    const message = flash?.success;

    useEffect(() => {
        if (message) {
            toast({ title: message, tone: 'success' });
        }
        // Chỉ chạy khi có thông báo mới; `toast` của provider có danh tính ổn định.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [message]);

    return null;
}
