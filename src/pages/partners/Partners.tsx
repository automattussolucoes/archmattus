
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"
import { Plus, Search, Handshake, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { useAuthStore } from "@/stores/auth-store"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

type Partner = Database['public']['Tables']['partners']['Row'] & {
    benefit_clubs?: { name: string } | null
}
type BenefitClub = Database['public']['Tables']['benefit_clubs']['Row']

export default function Partners() {
    const { profile } = useAuthStore()
    const [partners, setPartners] = useState<Partner[]>([])
    const [clubs, setClubs] = useState<BenefitClub[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingPartner, setEditingPartner] = useState<Partner | null>(null)

    // Form states
    const [formData, setFormData] = useState({
        name: "",
        category: "",
        email: "",
        phone: "",
        benefit_club_id: "none"
    })

    useEffect(() => {
        if (profile?.organization_id) {
            fetchData()
        }
    }, [profile?.organization_id])

    async function fetchData() {
        setIsLoading(true)
        try {
            // Fetch Partners
            const { data: partnersData, error: partnersError } = await supabase
                .from('partners')
                .select(`
                    *,
                    benefit_clubs (
                        name
                    )
                `)
                .eq('organization_id', profile!.organization_id!)
                .order('name')

            if (partnersError) throw partnersError

            // Fetch Clubs for dropdown
            const { data: clubsData, error: clubsError } = await supabase
                .from('benefit_clubs')
                .select('*')
                .eq('organization_id', profile!.organization_id!)
                .eq('active', true)
                .order('name')

            if (clubsError) throw clubsError

            setPartners(partnersData || [])
            setClubs(clubsData || [])
        } catch (error) {
            console.error('Error fetching data:', error)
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
                category: formData.category,
                email: formData.email,
                phone: formData.phone,
                benefit_club_id: formData.benefit_club_id === "none" ? null : formData.benefit_club_id
            }

            if (editingPartner) {
                const { error } = await supabase
                    .from('partners')
                    .update(payload)
                    .eq('id', editingPartner.id)
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('partners')
                    .insert(payload)
                if (error) throw error
            }

            setIsDialogOpen(false)
            setEditingPartner(null)
            setFormData({ name: "", category: "", email: "", phone: "", benefit_club_id: "none" })
            fetchData()
        } catch (error) {
            console.error('Error saving partner:', error)
            alert('Erro ao salvar parceiro')
        }
    }

    function handleEdit(partner: Partner) {
        setEditingPartner(partner)
        setFormData({
            name: partner.name,
            category: partner.category || "",
            email: partner.email || "",
            phone: partner.phone || "",
            benefit_club_id: partner.benefit_club_id || "none"
        })
        setIsDialogOpen(true)
    }

    async function handleDelete(id: string) {
        if (!confirm('Tem certeza que deseja excluir este parceiro?')) return
        try {
            const { error } = await supabase.from('partners').delete().eq('id', id)
            if (error) throw error
            fetchData()
        } catch (error) {
            console.error('Error deleting partner:', error)
        }
    }

    // Filtered partners
    const filteredPartners = partners.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Parceiros</h1>
                    <p className="text-slate-500 mt-1">Gerencie seus fornecedores e lojas parceiras.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) {
                        setEditingPartner(null)
                        setFormData({ name: "", category: "", email: "", phone: "", benefit_club_id: "none" })
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="bg-slate-900 text-white hover:bg-slate-800">
                            <Plus className="mr-2 h-4 w-4" />
                            Novo Parceiro
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingPartner ? 'Editar Parceiro' : 'Novo Parceiro'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Nome da Empresa</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="Ex: Portobello Shop"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="category">Categoria</Label>
                                    <Input
                                        id="category"
                                        value={formData.category}
                                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        placeholder="Ex: Revestimentos"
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

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="contato@empresa.com"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="club">Clube de Benefícios (Tag)</Label>
                                <Select
                                    value={formData.benefit_club_id}
                                    onValueChange={value => setFormData({ ...formData, benefit_club_id: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione um clube" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Nenhum</SelectItem>
                                        {clubs.map(club => (
                                            <SelectItem key={club.id} value={club.id}>
                                                {club.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-[10px] text-slate-500">
                                    Associe este parceiro a um clube de benefícios para visualização rápida.
                                </p>
                            </div>

                            <DialogFooter>
                                <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white">
                                    {editingPartner ? 'Salvar Alterações' : 'Criar Parceiro'}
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
                    placeholder="Buscar parceiros..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead className="w-[300px]">Parceiro</TableHead>
                            <TableHead>Categoria</TableHead>
                            <TableHead>Contato</TableHead>
                            <TableHead>Clube</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-slate-500">
                                    Carregando parceiros...
                                </TableCell>
                            </TableRow>
                        ) : filteredPartners.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-32 text-center">
                                    <div className="flex flex-col items-center justify-center text-slate-500">
                                        <Handshake className="h-8 w-8 mb-2 opacity-20" />
                                        <p>Nenhum parceiro encontrado.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredPartners.map((partner) => (
                                <TableRow key={partner.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <TableCell className="font-medium">
                                        <div className="flex flex-col">
                                            <span className="text-slate-900">{partner.name}</span>
                                            {partner.website && (
                                                <a href={partner.website} target="_blank" rel="noreferrer" className="text-xs text-slate-400 hover:text-orange-500 truncate max-w-[200px]">
                                                    {partner.website}
                                                </a>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {partner.category ? (
                                            <Badge variant="outline" className="bg-slate-50 font-normal text-slate-600">
                                                {partner.category}
                                            </Badge>
                                        ) : (
                                            <span className="text-slate-400 text-xs">-</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col text-sm text-slate-600">
                                            <span>{partner.email}</span>
                                            <span className="text-xs text-slate-400">{partner.phone}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {partner.benefit_clubs ? (
                                            <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-200 border-violet-200 gap-1 pl-1.5 font-normal">
                                                <div className="h-1.5 w-1.5 rounded-full bg-violet-500"></div>
                                                {partner.benefit_clubs.name}
                                            </Badge>
                                        ) : (
                                            <span className="text-slate-400 text-xs">-</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <MoreHorizontal className="h-4 w-4 text-slate-500" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleEdit(partner)}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(partner.id)}>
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
