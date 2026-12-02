import { Link, usePage } from '@inertiajs/react';
import { FileText, LayoutDashboard, Library, type LucideIcon, Send, Settings, Users } from 'lucide-react';

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { lang } from '@/lang';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import AppLogo from './app-logo';
import { Avatar } from './teacher/avatar-letter';

type TeacherNavItem = { title: string; path: string; icon: LucideIcon; exact?: boolean };

const t = lang.teacher.nav;

/**
 * Thanh bên của cô (docs/screens/README.md, "Thanh điều hướng chung").
 * Không có "Thư viện chung": đó là Phase 3. Mục chưa làm dẫn tới trang "Sắp có".
 */
const items: TeacherNavItem[] = [
    { title: t.overview, path: '/dashboard', icon: LayoutDashboard, exact: true },
    { title: t.classes, path: '/classes', icon: Users },
    { title: t.activities, path: '/activities', icon: FileText },
    { title: t.words, path: '/words', icon: Library },
    { title: t.assignments, path: '/assignments', icon: Send },
    { title: t.settings, path: '/settings', icon: Settings },
];

const isActive = (item: TeacherNavItem, url: string) => (item.exact ? url === item.path : url === item.path || url.startsWith(`${item.path}/`));

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const { url } = usePage();

    return (
        <Sidebar collapsible="offcanvas" variant="inset" className="[&_[data-sidebar=sidebar]]:bg-white">
            <SidebarHeader className="px-3 pt-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="hover:bg-mimi-pink-50">
                            <Link href={route('dashboard')} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="px-3" aria-label={t.menuLabel}>
                    <SidebarMenu className="gap-1.5">
                        {items.map((item) => {
                            const active = isActive(item, url);

                            return (
                                <SidebarMenuItem key={item.path}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={active}
                                        className={cn(
                                            'rounded-mimi-pill h-12 gap-3 px-4 text-base font-bold [&>svg]:size-5',
                                            'text-mimi-text hover:bg-mimi-pink-50 hover:text-mimi-ink',
                                            'data-[active=true]:bg-mimi-pink data-[active=true]:text-mimi-ink data-[active=true]:shadow-mimi-btn-pink data-[active=true]:font-extrabold',
                                        )}
                                    >
                                        <Link href={item.path} prefetch aria-current={active ? 'page' : undefined}>
                                            <item.icon aria-hidden="true" />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="gap-3 p-3">
                {/* Giữ chỗ: hạn mức làm ở P3 (màn H2). */}
                <div className="rounded-mimi-card bg-mimi-pink-50 text-mimi-text p-4" data-testid="quota-placeholder">
                    <p className="text-sm font-extrabold">{t.quotaTitle}</p>
                    <p className="text-mimi-text-muted mt-1 text-sm">{t.quotaSoon}</p>
                </div>

                <div className="flex items-center gap-3 px-1">
                    <Avatar name={auth.user.name} size="md" />
                    <div className="min-w-0 flex-1">
                        <p className="text-mimi-text truncate text-sm font-extrabold">
                            {t.teacherPrefix} {auth.user.name}
                        </p>
                        <p className="text-mimi-text-muted text-sm">{t.profileRole}</p>
                    </div>
                </div>
                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    className="mimi-focus rounded-mimi-pill border-mimi-pink-border text-mimi-link hover:bg-mimi-pink-50 min-h-11 w-full cursor-pointer border-2 px-4 text-sm font-extrabold"
                >
                    {t.logout}
                </Link>
            </SidebarFooter>
        </Sidebar>
    );
}
