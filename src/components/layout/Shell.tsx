import React from "react"
import { Outlet, NavLink, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { NAV_ITEMS } from "@/lib/constants"
import { Building2, Settings, LogOut, Plus } from "lucide-react"
import { useAuthStore } from "@/stores/auth-store"

export function Shell() {
    const { pathname } = useLocation()
    const { profile, signOut } = useAuthStore()

    // Mobile Bottom Nav
    const MobileNav = () => (
        <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t bg-white px-4 lg:hidden">
            {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                    <NavLink
                        key={item.href}
                        to={item.href}
                        className={cn(
                            "flex flex-col items-center justify-center gap-1 rounded-md p-2 transition-colors",
                            isActive ? "text-slate-900" : "text-slate-500 hover:text-slate-900"
                        )}
                    >
                        <Icon className={cn("h-5 w-5", isActive && "fill-current/20")} />
                        <span className="text-[10px] font-medium">{item.label}</span>
                    </NavLink>
                )
            })}
        </nav>
    )

    // Desktop Sidebar
    const Sidebar = () => {
        const [showClub, setShowClub] = React.useState(false)
        const CORE_ITEMS = NAV_ITEMS.slice(0, 9) // Up to Parcceiros
        const CLUB_ITEMS = NAV_ITEMS.slice(9)    // The last 3 items

        return (
            <aside className="hidden w-64 flex-col border-r bg-white lg:flex">
                {/* Brand */}
                <div className="flex h-16 items-center gap-2 border-b px-6">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                        <Building2 className="h-5 w-5" />
                    </div>
                    <span className="font-heading text-lg font-bold tracking-tight">Archmattus</span>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto py-3 px-3">
                    <nav className="space-y-0.5">
                        {CORE_ITEMS.map((item) => {
                            const Icon = item.icon
                            const isActive = pathname === item.href
                            return (
                                <NavLink
                                    key={item.href}
                                    to={item.href}
                                    className={cn(
                                        "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                                        isActive
                                            ? "bg-slate-100 text-slate-900"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                    )}
                                >
                                    <Icon className={cn("h-4 w-4", isActive && "fill-current/20")} />
                                    {item.label}
                                </NavLink>
                            )
                        })}

                        {/* Separator & Toggle */}
                        <div className="pt-2 mt-2 border-t border-slate-100">
                            <button
                                onClick={() => setShowClub(!showClub)}
                                className="flex w-full items-center justify-between px-3 py-1.5 text-[10px] font-bold text-slate-300 uppercase tracking-wider hover:text-slate-500 transition-colors"
                            >
                                <span>Clube de Benefícios</span>
                                <Plus className={cn("h-3 w-3 transition-transform", showClub && "rotate-45")} />
                            </button>

                            {showClub && (
                                <div className="mt-1 space-y-0.5 animate-in slide-in-from-top-2 duration-200">
                                    {CLUB_ITEMS.map((item) => {
                                        const Icon = item.icon
                                        const isActive = pathname === item.href
                                        return (
                                            <NavLink
                                                key={item.href}
                                                to={item.href}
                                                className={cn(
                                                    "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                                                    isActive
                                                        ? "bg-blue-50 text-blue-700"
                                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                                )}
                                            >
                                                <Icon className={cn("h-4 w-4", isActive && "fill-current/20")} />
                                                {item.label}
                                            </NavLink>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </nav>
                </div>

                {/* User & Settings */}
                <div className="border-t p-4">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden border">
                            <span className="text-xs font-medium text-slate-600">
                                {profile?.full_name?.substring(0, 2).toUpperCase() || "U"}
                            </span>
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="truncate text-sm font-medium">{profile?.full_name || profile?.email || "Usuário"}</span>
                            <span className="truncate text-xs text-slate-500 uppercase tracking-wider">{profile?.role || "Arquiteto"}</span>
                        </div>
                    </div>

                    <nav className="space-y-0.5">
                        <NavLink
                            to="/settings"
                            className="flex items-center gap-3 rounded-md px-3 py-1.5 text-sm font-medium transition-colors text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        >
                            <Settings className="h-4 w-4" />
                            Configurações
                        </NavLink>
                        <button
                            onClick={() => signOut()}
                            className="flex w-full items-center gap-3 rounded-md px-3 py-1.5 text-sm font-medium transition-colors text-red-500 hover:bg-red-50 hover:text-red-600"
                        >
                            <LogOut className="h-4 w-4" />
                            Sair
                        </button>
                    </nav>
                </div>
            </aside>
        )
    }

    return (
        <div className="flex h-screen w-full bg-slate-50">
            <Sidebar />

            <main className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Mobile Header */}
                <header className="flex h-16 items-center justify-between border-b bg-white px-4 lg:hidden">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                            <Building2 className="h-5 w-5" />
                        </div>
                        <span className="font-heading text-lg font-bold tracking-tight">Archmattus</span>
                    </div>
                    <button className="p-2 text-slate-600 hover:text-slate-900">
                        <div className="h-8 w-8 rounded-full bg-slate-200 border flex items-center justify-center">
                            <span className="text-xs font-medium">
                                {profile?.full_name?.substring(0, 2).toUpperCase() || "U"}
                            </span>
                        </div>
                    </button>
                </header>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-4 lg:p-8 pb-20 lg:pb-8">
                    <Outlet />
                </div>

                <MobileNav />
            </main>
        </div>
    )
}
