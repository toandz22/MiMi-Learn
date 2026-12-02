import MimiAuthLayout, { type AuthPanel } from '@/layouts/auth/mimi-auth-layout';

/** Khung của các màn vào hệ thống. Dùng giao diện Mimi (P1.01). */
export default function AuthLayout({
    children,
    title,
    description,
    panel,
}: {
    children: React.ReactNode;
    title: string;
    description?: string;
    panel?: AuthPanel;
}) {
    return (
        <MimiAuthLayout title={title} description={description} panel={panel}>
            {children}
        </MimiAuthLayout>
    );
}
