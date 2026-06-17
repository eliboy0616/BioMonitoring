import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 z-30 flex h-16 shrink-0 items-center justify-between border-b px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">

            {/* LEFT SIDE */}
            <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger className="-ml-1 text-[#00716b] hover:bg-[rgba(0,113,107,0.35)] hover:text-black" />

                <div className="hidden h-6 w-px bg-slate-200 md:block" />

                <div className="min-w-0 text-slate-600">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="flex items-center gap-3">
                <LiveClock />
            </div>
        </header>
    );
}

function LiveClock() {
    const [time, setTime] = useState(new Date())

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date())
        }, 1000)

        return () => clearInterval(timer)
    }, [])

    return (
        <div className="px-4 py-2 rounded-lg shadow text-sm flex items-center gap-2 bg-[#00716b]">
            <Clock className="w-4 h-4 text-white" />

            <span className="text-white">
                {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>

            <span className="text-white">|</span>

            <span className="text-white">
                {time.toLocaleDateString([], {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                })}
            </span>
        </div>
    )
}
