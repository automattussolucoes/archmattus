
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"
import { Plus, Search, Crown, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { useAuthStore } from "@/stores/auth-store"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"

type BenefitClub = Database['public']['Tables']['benefit_clubs']['Row']

export default function BenefitClub() {
    const { profile } = useAuthStore()
    const [clubs, setClubs] = useState<BenefitClub[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingClub, setEditingClub] = useState<BenefitClub | null>(null)

    // Form states
    const [formData, setFormData] = useState({
        name: "",
        description: ""
    })

    useEffect(() => {
        if (profile?.organization_id) {
            fetchData()
        }
    }, [profile?.organization_id])

    async function fetchData() {
        setIsLoading(true)
        try {
            const { data, error } = await supabase
                .from('benefit_clubs')
                .select('*')
                .eq('organization_id', profile!.organization_id!)
                .order('name')

            if (error) throw error
            setClubs(data || [])
        } catch (error) {
            console.error('Error fetching clubs:', error)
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
                description: formData.description
            }

            if (editingClub) {
                const { error } = await supabase
                    .from('benefit_clubs')
                    .update(payload)
                    .eq('id', editingClub.id)
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('benefit_clubs')
                    .insert(payload)
                if (error) throw error
            }

            setIsDialogOpen(false)
            setEditingClub(null)
            setFormData({ name: "", description: "" })
            fetchData()
        } catch (error) {
            console.error('Error saving club:', error)
            alert('Erro ao salvar clube')
        }
    }

    function handleEdit(club: BenefitClub) {
        setEditingClub(club)
        setFormData({
            name: club.name,
            description: club.description || ""
        })
        setIsDialogOpen(true)
    }

    async function handleDelete(id: string) {
        if (!confirm('Tem certeza que deseja excluir este clube? \nIsso pode afetar parceiros vinculados.')) return
        try {
            const { error } = await supabase.from('benefit_clubs').delete().eq('id', id)
            if (error) throw error
            fetchData()
        } catch (error) {
            console.error('Error deleting club:', error)
            alert('Não foi possível excluir. Verifique se existem parceiros vinculados.')
        }
    }

    // Filtered clubs
    const filteredClubs = clubs.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Clube de Benefícios</h1>
                    <p className="text-slate-500 mt-1">Gerencie os programas de fidelidade e clubes.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) {
                        setEditingClub(null)
                        setFormData({ name: "", description: "" })
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="bg-slate-900 text-white hover:bg-slate-800">
                            <Plus className="mr-2 h-4 w-4" />
                            Novo Clube
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingClub ? 'Editar Clube' : 'Novo Clube'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Nome do Clube</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="Ex: Clube Arquitetura VIP"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Descrição</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Regras e detalhes do clube..."
                                    className="resize-none"
                                />
                            </div>

                            <DialogFooter>
                                <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white">
                                    {editingClub ? 'Salvar Alterações' : 'Criar Clube'}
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
                    placeholder="Buscar clubes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead className="w-[300px]">Nome</TableHead>
                            <TableHead>Descrição</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center text-slate-500">
                                    Carregando clubes...
                                </TableCell>
                            </TableRow>
                        ) : filteredClubs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-32 text-center">
                                    <div className="flex flex-col items-center justify-center text-slate-500">
                                        <Crown className="h-8 w-8 mb-2 opacity-20" />
                                        <p>Nenhum clube encontrado.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredClubs.map((club) => (
                                <TableRow key={club.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <TableCell className="font-medium">
                                        <span className="text-slate-900">{club.name}</span>
                                    </TableCell>
                                    <TableCell className="text-slate-600 max-w-sm truncate">
                                        {club.description || "-"}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={club.active ? "bg-green-50 text-green-700 border-green-200" : "bg-slate-50 text-slate-500"}>
                                            {club.active ? "Ativo" : "Inativo"}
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
                                                <DropdownMenuItem onClick={() => handleEdit(club)}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(club.id)}>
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
