import { usePage } from '@inertiajs/react';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarUser } from '@/components/app-sidebar-user';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {

    const { auth } = usePage().props as any;
    const isAdmin = auth.user?.email === "naashiknazar@gmail.com";

    return (
        <AppShell variant="sidebar">

            {isAdmin ? <AppSidebar /> : <AppSidebarUser />}

            <AppContent variant="sidebar" className="overflow-x-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>

        </AppShell>
    );
}