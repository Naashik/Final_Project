import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';

export function AppSidebarUser() {

    const { url } = usePage(); // ✅ current URL

    const navItems = [
        {
            title: 'Dashboard',
            href: '/user-dashboard',
            active: url.startsWith('/user-dashboard'),
        },
        {
            title: 'Orders',
            href: '/orders',
            active: url.startsWith('/orders'),
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">

            {/* HEADER */}
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/user-dashboard">
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* CONTENT */}
            <SidebarContent>
                <div className="flex flex-col gap-2 px-3">

                    {navItems.map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition
                                ${item.active
                                    ? 'bg-white text-black font-semibold'
                                    : 'text-white hover:bg-gray-800'
                                }
                            `}
                        >
                            <LayoutGrid size={18} />
                            {item.title}
                        </Link>
                    ))}

                </div>
            </SidebarContent>

            {/* FOOTER */}
            <SidebarFooter>
                <NavFooter items={[]} className="mt-auto" />
                <NavUser />
            </SidebarFooter>

        </Sidebar>
    );
}