
import {
    LayoutDashboard,
    FolderKanban,
    Users,
    Wallet,
    Settings,
    Calendar,
    UserCircle,
    Handshake,
    Crown,
    UserCheck,
    MapPin,
    Package,
    Gift
} from "lucide-react"

export const NAV_ITEMS = [
    {
        label: "Visão Geral",
        icon: LayoutDashboard,
        href: "/dashboard",
    },
    {
        label: "Agenda",
        icon: Calendar,
        href: "/agenda",
    },
    {
        label: "Projetos",
        icon: FolderKanban,
        href: "/projects",
    },
    {
        label: "Financeiro",
        icon: Wallet,
        href: "/finance",
    },
    {
        label: "Clientes",
        icon: UserCircle,
        href: "/clients",
    },
    {
        label: "Visitas",
        icon: MapPin,
        href: "/visits",
    },
    {
        label: "Pacotes",
        icon: Package,
        href: "/visit-packages",
    },
    {
        label: "Equipe",
        icon: Users,
        href: "/team",
    },
    {
        label: "Parceiros",
        icon: Handshake,
        href: "/partners",
    },
    {
        label: "Clube de Benefícios",
        icon: Crown,
        href: "/benefit-club",
    },
    {
        label: "Membros do Clube",
        icon: UserCheck,
        href: "/club-members",
    },
    {
        label: "Indicações",
        icon: Gift,
        href: "/referrals",
    },
]

export const SETTINGS_ITEM = {
    label: "Configurações",
    icon: Settings,
    href: "/settings",
}
