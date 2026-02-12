
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"
import { Plus, Search, Gift, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { useAuthStore } from "@/stores/auth-store"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

type Referral = Database['public']['Tables']['referrals']['Row'] & {
    partners?: { name: string } | null
    benefit_clubs?: { name: string } | null
    projects?: { name: string } | null
}

export default function Referrals() {
    const { profile } = useAuthStore()
    const [referrals, setReferrals] = useState<Referral[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingReferral, setEditingReferral] = useState<Referral | null>(null)

    // Relation data options
    const [partners, setPartners] = useState<{ id: string, name: string }[]>([])
    const [clubs, setClubs] = useState<{ id: string, name: string }[]>([])
    const [projects, setProjects] = useState<{ id: string, name: string }[]>([])

    // Form states
    const [formData, setFormData] = useState({
        referrer_type: "partner", // partner or club
        partner_id: "none",
        benefit_club_id: "none",
        client_name: "",
        project_id: "none",
        commission_value: "",
        status: "pending",
        notes: ""
    })

    useEffect(() => {
        if (profile?.organization_id) {
            fetchData()
            fetchOptions()
        }
    }, [profile?.organization_id])

    async function fetchOptions() {
        const orgId = profile!.organization_id!

        // Fetch Partners
        const { data: pData } = await supabase.from('partners').select('id, name').eq('organization_id', orgId).order('name')
        if (pData) setPartners(pData)

        // Fetch Clubs
        const { data: cData } = await supabase.from('benefit_clubs').select('id, name').eq('organization_id', orgId).eq('active', true).order('name')
        if (cData) setClubs(cData)

        // Fetch Projects
        const { data: prjData } = await supabase.from('projects').select('id, name').eq('organization_id', orgId).order('name')
        if (prjData) setProjects(prjData)
    }

    async function fetchData() {
        setIsLoading(true)
        try {
            const { data, error } = await supabase
                .from('referrals')
                .select(`
                    *,
                    partners (name),
                    benefit_clubs (name),
                    projects (name)
                `)
                .eq('organization_id', profile!.organization_id!)
                .order('created_at', { ascending: false })

            if (error) throw error
            // @ts-ignore
            setReferrals(data || [])
        } catch (error) {
            console.error('Error fetching referrals:', error)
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
                referrer_type: formData.referrer_type,
                partner_id: formData.referrer_type === "partner" && formData.partner_id !== "none" ? formData.partner_id : null,
                benefit_club_id: formData.referrer_type === "club" && formData.benefit_club_id !== "none" ? formData.benefit_club_id : null,
                client_name: formData.client_name || null,
                project_id: formData.project_id === "none" ? null : formData.project_id,
                commission_value: formData.commission_value ? parseFloat(formData.commission_value) : null,
                status: formData.status,
                notes: formData.notes
            }

            if (editingReferral) {
                const { error } = await supabase
                    .from('referrals')
                    .update(payload)
                    .eq('id', editingReferral.id)
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('referrals')
                    .insert(payload)
                if (error) throw error
            }

            setIsDialogOpen(false)
            setEditingReferral(null)
            setFormData({
                referrer_type: "partner",
                partner_id: "none",
                benefit_club_id: "none",
                client_name: "",
                project_id: "none",
                commission_value: "",
                status: "pending",
                notes: ""
            })
            fetchData()
        } catch (error) {
            console.error('Error saving referral:', error)
            alert('Erro ao salvar indicação')
        }
    }

    function handleEdit(referral: Referral) {
        setEditingReferral(referral)
        setFormData({
            referrer_type: referral.referrer_type || "partner",
            partner_id: referral.partner_id || "none",
            benefit_club_id: referral.benefit_club_id || "none",
            client_name: referral.client_name || "",
            project_id: referral.project_id || "none",
            commission_value: referral.commission_value?.toString() || "",
            status: referral.status || "pending",
            notes: referral.notes || ""
        })
        setIsDialogOpen(true)
    }

    async function handleDelete(id: string) {
        if (!confirm('Tem certeza que deseja excluir esta indicação?')) return
        try {
            const { error } = await supabase.from('referrals').delete().eq('id', id)
            if (error) throw error
            fetchData()
        } catch (error) {
            console.error('Error deleting referral:', error)
        }
    }

    const filteredReferrals = referrals.filter(r =>
        r.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.partners?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.benefit_clubs?.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Indicações e RT</h1>
                    <p className="text-slate-500 mt-1">Gerencie Reservas Técnicas e comissões de parceiros.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) {
                        setEditingReferral(null)
                        setFormData({
                            referrer_type: "partner",
                            partner_id: "none",
                            benefit_club_id: "none",
                            client_name: "",
                            project_id: "none",
                            commission_value: "",
                            status: "pending",
                            notes: ""
                        })
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="bg-slate-900 text-white hover:bg-slate-800">
                            <Plus className="mr-2 h-4 w-4" />
                            Nova Indicação
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-xl">
                        <DialogHeader>
                            <DialogTitle>{editingReferral ? 'Editar Indicação' : 'Nova Indicação'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4 py-4">

                            <div className="space-y-2">
                                <Label>Origem da Indicação</Label>
                                <RadioGroup
                                    value={formData.referrer_type}
                                    onValueChange={(val: string) => setFormData({ ...formData, referrer_type: val })}
                                    className="flex gap-4"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="partner" id="r-partner" />
                                        <Label htmlFor="r-partner">Parceiro (Loja)</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="club" id="r-club" />
                                        <Label htmlFor="r-club">Clube de Benefício</Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            {formData.referrer_type === 'partner' ? (
                                <div className="space-y-2">
                                    <Label htmlFor="partner">Parceiro</Label>
                                    <Select
                                        value={formData.partner_id}
                                        onValueChange={value => setFormData({ ...formData, partner_id: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Selecione</SelectItem>
                                            {partners.map(p => (
                                                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Label htmlFor="club">Clube</Label>
                                    <Select
                                        value={formData.benefit_club_id}
                                        onValueChange={value => setFormData({ ...formData, benefit_club_id: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Selecione</SelectItem>
                                            {clubs.map(c => (
                                                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="client_name">Cliente Indicado</Label>
                                <Input
                                    id="client_name"
                                    value={formData.client_name}
                                    onChange={e => setFormData({ ...formData, client_name: e.target.value })}
                                    placeholder="Nome do cliente..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="commission">Valor (RT / Comissão)</Label>
                                    <Input
                                        id="commission"
                                        type="number"
                                        step="0.01"
                                        value={formData.commission_value}
                                        onChange={e => setFormData({ ...formData, commission_value: e.target.value })}
                                        placeholder="0.00"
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
                                            <SelectItem value="pending">Pendente</SelectItem>
                                            <SelectItem value="paid">Recebido</SelectItem>
                                            <SelectItem value="cancelled">Cancelado</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="project">Projeto Relacionado (Opcional)</Label>
                                <Select
                                    value={formData.project_id}
                                    onValueChange={value => setFormData({ ...formData, project_id: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Nenhum</SelectItem>
                                        {projects.map(p => (
                                            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="notes">Notas / Observações</Label>
                                <Textarea
                                    id="notes"
                                    value={formData.notes}
                                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                    placeholder="Detalhes..."
                                    className="resize-none h-20"
                                />
                            </div>

                            <DialogFooter>
                                <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white">
                                    {editingReferral ? 'Salvar Alterações' : 'Registrar Indicação'}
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
                    placeholder="Buscar indicações..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead>Origem</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Projeto</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                                    Carregando indicações...
                                </TableCell>
                            </TableRow>
                        ) : filteredReferrals.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center">
                                    <div className="flex flex-col items-center justify-center text-slate-500">
                                        <Gift className="h-8 w-8 mb-2 opacity-20" />
                                        <p>Nenhuma indicação registrada.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredReferrals.map((referral) => (
                                <TableRow key={referral.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <TableCell className="font-medium">
                                        <div className="flex flex-col">
                                            <span className="text-slate-900">
                                                {referral.referrer_type === 'partner'
                                                    ? referral.partners?.name
                                                    : referral.benefit_clubs?.name || "Desconhecido"}
                                            </span>
                                            <span className="text-xs text-slate-400 capitalize">{referral.referrer_type === 'partner' ? 'Parceiro' : 'Clube'}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {referral.client_name ? (
                                            <span className="text-slate-700">{referral.client_name}</span>
                                        ) : (
                                            <span className="text-slate-400 text-xs">-</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-slate-900 font-medium">
                                            {referral.commission_value ? `R$ ${referral.commission_value.toFixed(2)}` : '-'}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        {referral.projects ? (
                                            <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                                                {referral.projects.name}
                                            </Badge>
                                        ) : (
                                            <span className="text-slate-400 text-xs">-</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={`
                                            ${referral.status === 'paid' ? 'bg-green-100 text-green-700 hover:bg-green-200' : ''}
                                            ${referral.status === 'pending' ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' : ''}
                                            ${referral.status === 'cancelled' ? 'bg-red-100 text-red-700 hover:bg-red-200' : ''}
                                        `}>
                                            {referral.status === 'paid' ? 'Recebido' :
                                                referral.status === 'pending' ? 'Pendente' : 'Cancelado'}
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
                                                <DropdownMenuItem onClick={() => handleEdit(referral)}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(referral.id)}>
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
