
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"
import { Plus, Search, UserCheck, MoreHorizontal, Pencil, Trash2, Crown } from "lucide-react"
import { useAuthStore } from "@/stores/auth-store"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

type ClubMember = Database['public']['Tables']['club_members']['Row'] & {
    benefit_clubs?: { name: string } | null
}

export default function ClubMembers() {
    const { profile } = useAuthStore()
    const [members, setMembers] = useState<ClubMember[]>([])
    const [clubs, setClubs] = useState<{ id: string, name: string }[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingMember, setEditingMember] = useState<ClubMember | null>(null)

    // Form states
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        role: "",
        status: "active",
        benefit_club_id: "none"
    })

    useEffect(() => {
        if (profile?.organization_id) {
            fetchData()
            fetchClubs()
        }
    }, [profile?.organization_id])

    async function fetchClubs() {
        const { data } = await supabase.from('benefit_clubs').select('id, name').eq('organization_id', profile!.organization_id!).eq('active', true).order('name')
        if (data) setClubs(data)
    }

    async function fetchData() {
        setIsLoading(true)
        try {
            const { data, error } = await supabase
                .from('club_members')
                .select(`
                    *,
                    benefit_clubs (name)
                `)
                .eq('organization_id', profile!.organization_id!)
                .order('name')

            if (error) throw error
            // @ts-ignore
            setMembers(data || [])
        } catch (error) {
            console.error('Error fetching members:', error)
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!profile?.organization_id) return

        try {
            const payload = {
                organization_id: profile.organization_id,
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                role: formData.role,
                status: formData.status,
                benefit_club_id: formData.benefit_club_id === "none" ? null : formData.benefit_club_id
            }

            if (editingMember) {
                const { error } = await supabase
                    .from('club_members')
                    .update(payload)
                    .eq('id', editingMember.id)
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('club_members')
                    .insert(payload)
                if (error) throw error
            }

            setIsDialogOpen(false)
            setEditingMember(null)
            setFormData({ name: "", email: "", phone: "", role: "", status: "active", benefit_club_id: "none" })
            fetchData()
        } catch (error) {
            console.error('Error saving member:', error)
            alert('Erro ao salvar membro')
        }
    }

    function handleEdit(member: ClubMember) {
        setEditingMember(member)
        setFormData({
            name: member.name,
            email: member.email || "",
            phone: member.phone || "",
            role: member.role || "",
            status: member.status || "active",
            benefit_club_id: member.benefit_club_id || "none"
        })
        setIsDialogOpen(true)
    }

    async function handleDelete(id: string) {
        if (!confirm('Tem certeza que deseja excluir este membro?')) return
        try {
            const { error } = await supabase.from('club_members').delete().eq('id', id)
            if (error) throw error
            fetchData()
        } catch (error) {
            console.error('Error deleting member:', error)
        }
    }

    const filteredMembers = members.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.benefit_clubs?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Membros do Clube</h1>
                    <p className="text-slate-500 mt-1">Gerencie os profissionais associados aos clubes.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) {
                        setEditingMember(null)
                        setFormData({ name: "", email: "", phone: "", role: "", status: "active", benefit_club_id: "none" })
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="bg-slate-900 text-white hover:bg-slate-800">
                            <Plus className="mr-2 h-4 w-4" />
                            Novo Membro
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingMember ? 'Editar Membro' : 'Novo Membro'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Nome Completo</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="Ex: Arq. João Silva"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="joao@example.com"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Telefone</Label>
                                    <Input
                                        id="phone"
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        placeholder="(00) 00000-0000"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="role">Função / Cargo</Label>
                                    <Input
                                        id="role"
                                        value={formData.role}
                                        onChange={e => setFormData({ ...formData, role: e.target.value })}
                                        placeholder="Ex: Arquiteto Sênior"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={formData.status}
                                        onValueChange={value => setFormData({ ...formData, status: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Ativo</SelectItem>
                                            <SelectItem value="inactive">Inativo</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="club">Clube de Benefícios</Label>
                                <Select
                                    value={formData.benefit_club_id}
                                    onValueChange={value => setFormData({ ...formData, benefit_club_id: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Nenhum</SelectItem>
                                        {clubs.map(c => (
                                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <DialogFooter>
                                <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white">
                                    {editingMember ? 'Salvar Alterações' : 'Adicionar Membro'}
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
                    placeholder="Buscar membros..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead className="w-[300px]">Nome / Contato</TableHead>
                            <TableHead>Função</TableHead>
                            <TableHead>Clube</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-slate-500">
                                    Carregando membros...
                                </TableCell>
                            </TableRow>
                        ) : filteredMembers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-32 text-center">
                                    <div className="flex flex-col items-center justify-center text-slate-500">
                                        <UserCheck className="h-8 w-8 mb-2 opacity-20" />
                                        <p>Nenhum membro encontrado.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredMembers.map((member) => (
                                <TableRow key={member.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <TableCell className="font-medium">
                                        <div className="flex flex-col">
                                            <span className="text-slate-900">{member.name}</span>
                                            <span className="text-xs text-slate-400">{member.email}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-slate-600 text-sm">
                                            {member.role || "-"}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        {member.benefit_clubs ? (
                                            <Badge variant="outline" className="gap-1 pl-1 bg-violet-50 text-violet-700 border-violet-100">
                                                <Crown className="h-3 w-3" />
                                                {member.benefit_clubs.name}
                                            </Badge>
                                        ) : (
                                            <span className="text-slate-400 text-xs">-</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={`
                                            ${member.status === 'active' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}
                                        `}>
                                            {member.status === 'active' ? 'Ativo' : 'Inativo'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <MoreHorizontal className="h-4 w-4 text-slate-500" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleEdit(member)}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(member.id)}>
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Excluir
                                                </DropdownMenuItem>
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
