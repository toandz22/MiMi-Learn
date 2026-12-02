import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { ToastProvider } from '@/components/mimi';
import { FlashToast } from '@/components/teacher/flash-toast';
import { type BreadcrumbItem } from '@/types';

/** Khung khu vực cô giáo: thanh bên Mimi + thông báo (toast). Dùng cho mọi trang cô, kể cả Cài đặt. */
export default function AppSidebarLayout({ children, breadcrumbs = [] }: { children: React.ReactNode; breadcrumbs?: BreadcrumbItem[] }) {
    return (
        <ToastProvider>
            <AppShell variant="sidebar">
                <AppSidebar />
                <AppContent variant="sidebar" className="bg-mimi-page text-mimi-text min-w-0">
                    <AppSidebarHeader breadcrumbs={breadcrumbs} />
                    {children}
                </AppContent>
            </AppShell>
            <FlashToast />
        </ToastProvider>
    );
}
