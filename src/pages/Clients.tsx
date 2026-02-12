import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"
import { Plus, Search, Mail, MoreHorizontal, FileText, UserCircle } from "lucide-react"
import { useAuthStore } from "@/stores/auth-store"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

type Profile = Database['public']['Tables']['profiles']['Row'] & {
    // We could join with projects count if we wanted
    projects?: { count: number }[]
}

export default function Clients() {
    const { profile } = useAuthStore()
    const [clients, setClients] = useState<Profile[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    // Form for Invite (Mock)
    const [inviteData, setInviteData] = useState({
        email: "",
        full_name: "",
        phone: ""
    })

    useEffect(() => {
        if (profile?.organization_id) {
            fetchClients()
        }
    }, [profile?.organization_id])

    async function fetchClients() {
        setIsLoading(true)
        try {
            // Fetch profiles with role 'client'
            // Also getting project count would be nice but requires complex query or separate call.
            // For now simple fetch.
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('organization_id', profile!.organization_id!)
                .eq('role', 'client')
                .order('full_name')

            if (error) throw error
            setClients(data || [])
        } catch (error) {
            console.error('Error fetching clients:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const filteredClients = clients.filter(c =>
        c.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    async function handleInvite(e: React.FormEvent) {
        e.preventDefault()
        alert("Convite enviado (Mock)! O cliente receberá um link para cadastro.")
        setIsDialogOpen(false)
        setInviteData({ email: "", full_name: "", phone: "" })
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Clientes</h1>
                    <p className="text-slate-500 mt-1">Gerencie seus clientes e acessos aos projetos.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-slate-900 text-white hover:bg-slate-800">
                            <Plus className="mr-2 h-4 w-4" />
                            Novo Cliente
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Cadastrar Novo Cliente</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleInvite} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="full_name">Nome do Cliente</Label>
                                <Input
                                    id="full_name"
                                    value={inviteData.full_name}
                                    onChange={(e) => setInviteData({ ...inviteData, full_name: e.target.value })}
                                    placeholder="Ex: Carlos Construtor"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={inviteData.email}
                                    onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                                    placeholder="cliente@email.com"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Telefone / WhatsApp</Label>
                                <Input
                                    id="phone"
                                    value={inviteData.phone}
                                    onChange={(e) => setInviteData({ ...inviteData, phone: e.target.value })}
                                    placeholder="(11) 99999-9999"
                                />
                            </div>
                            <DialogFooter>
                                <Button type="submit" className="bg-slate-900 text-white hover:bg-slate-800">
                                    Cadastrar
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 w-full sm:w-80 shadow-sm focus-within:ring-2 focus-within:ring-orange-100 transition-all">
                <Search className="h-4 w-4 text-slate-400 ml-2" />
                <input
                    className="flex-1 bg-transparent border-none text-sm focus:outline-none placeholder:text-slate-400"
                    placeholder="Buscar clientes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="rounded-md border bg-white shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Cliente</TableHead>
                            <TableHead>Contato</TableHead>
                            <TableHead>Projetos</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    Carregando...
                                </TableCell>
                            </TableRow>
                        ) : filteredClients.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-48 text-center">
                                    <div className="flex flex-col items-center justify-center text-slate-500">
                                        <UserCircle className="h-10 w-10 mb-2 opacity-20" />
                                        <p>Nenhum cliente cadastrado.</p>
                                        <p className="text-sm">Convide clientes para dar acesso aos projetos.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredClients.map((client) => (
                                <TableRow key={client.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-3">
                                            <Avatar>
                                                <AvatarImage src={client.avatar_url || ""} />
                                                <AvatarFallback className="bg-orange-100 text-orange-700">
                                                    {client.full_name?.substring(0, 2).toUpperCase() || "C"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <div className="font-medium">{client.full_name}</div>
                                                <div className="text-xs text-slate-500">Desde {new Date(client.created_at).getFullYear()}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-1 text-sm">
                                            <div className="flex items-center gap-2 text-slate-600">
                                                <Mail className="h-3 w-3" />
                                                {client.email}
                                            </div>
                                            {/* Note: Profile table doesn't have phone in provided schema types, but maybe standard does? 
                                                If not, we just don't show it or assume it's there if schema update happens. 
                                                Actually schema provided earlier HAS phone in 'partners' but 'profiles' only has full_name, role, avatar. 
                                                Wait, 'club_members' has phone. 'profiles' schema shown earlier does NOT have phone.
                                                I will skip phone display for now to be safe.
                                            */}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {/* Placeholder for project count */}
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <FileText className="h-4 w-4" />
                                            <span>-</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                                            Ativo
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Ações</DropdownMenuLabel>
                                                <DropdownMenuItem>Editar</DropdownMenuItem>
                                                <DropdownMenuItem>Ver Projetos</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-red-600">Remover Acesso</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
