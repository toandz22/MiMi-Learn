import { type MimiBubbleTone, type MimiMood } from '@/components/mimi';
import MimiAuthLayout, { type AuthPanel } from '@/layouts/auth/mimi-auth-layout';

/** Khung của các màn vào hệ thống. Dùng giao diện Mimi (P1.01). */
export default function AuthLayout({
    children,
    title,
    description,
    panel,
    mood,
    bubble,
    bubbleTone,
    coverEyes,
}: {
    children: React.ReactNode;
    title: string;
    description?: string;
    panel?: AuthPanel;
    mood?: MimiMood;
    bubble?: string;
    bubbleTone?: MimiBubbleTone;
    coverEyes?: boolean;
}) {
    return (
        <MimiAuthLayout
            title={title}
            description={description}
            panel={panel}
            mood={mood}
            bubble={bubble}
            bubbleTone={bubbleTone}
            coverEyes={coverEyes}
        >
            {children}
        </MimiAuthLayout>
    );
}
