import { CircleAlert, FingerprintIcon } from 'lucide-react';
import { NavMain } from '@/components/nav-main';
import { Sidebar, SidebarContent } from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Attendance Logs',
        href: '/attendancelogs',
        icon: FingerprintIcon,
    },
    {
        title: 'Failed Logs',
        href: '/failedlogs',
        icon: CircleAlert,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon">
            <SidebarContent className="mt-25">
                <NavMain items={mainNavItems} />
            </SidebarContent>
        </Sidebar>
    );
}
