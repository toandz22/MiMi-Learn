import { usePage } from '@inertiajs/react';

import { MimiMascot } from '@/components/mimi';
import { type SharedData } from '@/types';

/** Logo trên thanh bên của cô: Mimi nhỏ + tên sản phẩm. */
export default function AppLogo() {
    const { name } = usePage<SharedData>().props;

    return (
        <>
            <MimiMascot size={36} animated={false} label="" />
            <span className="text-mimi-text truncate text-xl font-extrabold">{name}</span>
        </>
    );
}
