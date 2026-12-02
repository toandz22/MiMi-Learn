import { MimiMascot, type MimiMood } from '@/components/mimi';

type AuthPeekProps = {
    mood?: MimiMood;
    coverEyes?: boolean;
};

/**
 * Mimi ló đầu lên trên mép thẻ, hai chân bám vào mép. Chỉ hiện ở điện thoại (laptop đã có Mimi lớn ở nửa trái).
 * Đặt ngay trước thẻ; thẻ phải có `relative z-10` để che phần cắt dưới cằm.
 */
export default function AuthPeek({ mood = 'idle', coverEyes = false }: AuthPeekProps) {
    return (
        <div aria-hidden="true" className="relative z-20 -mb-3.5 flex justify-center lg:hidden">
            <MimiMascot mood={mood} coverEyes={coverEyes} crop="head" size={120} label="" />
            {/* Hai chân bám mép thẻ, vẽ đè lên thẻ */}
            <span className="border-mimi-pink-shadow bg-mimi-pink absolute -bottom-2 left-[calc(50%-44px)] h-5 w-9 rounded-full border-[3px]" />
            <span className="border-mimi-pink-shadow bg-mimi-pink absolute right-[calc(50%-44px)] -bottom-2 h-5 w-9 rounded-full border-[3px]" />
        </div>
    );
}
