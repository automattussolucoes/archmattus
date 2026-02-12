
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"
import { Plus, Search, MapPin, MoreHorizontal, Pencil, Trash2, Calendar } from "lucide-react"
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

type Visit = Database['public']['Tables']['visits']['Row'] & {
    partners?: { name: string } | null
    visit_packages?: { name: string } | null
    projects?: { name: string } | null
    profiles?: { full_name: string } | null // Linked client
}

export default function Visits() {
    const { profile } = useAuthStore()
    const [visits, setVisits] = useState<Visit[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingVisit, setEditingVisit] = useState<Visit | null>(null)

    // Relation data options
    const [partners, setPartners] = useState<{ id: string, name: string }[]>([])
    const [packages, setPackages] = useState<{ id: string, name: string }[]>([])
    const [projects, setProjects] = useState<{ id: string, name: string }[]>([])

    // Form states
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        location: "",
        notes: "",
        partner_id: "none",
        package_id: "none",
        project_id: "none",
        status: "completed"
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

        // Fetch Packages
        const { data: pkgData } = await supabase.from('visit_packages').select('id, name').eq('organization_id', orgId).order('name')
        if (pkgData) setPackages(pkgData)

        // Fetch Projects
        const { data: prjData } = await supabase.from('projects').select('id, name').eq('organization_id', orgId).order('name')
        if (prjData) setProjects(prjData)
    }

    async function fetchData() {
        setIsLoading(true)
        try {
            const { data, error } = await supabase
                .from('visits')
                .select(`
                    *,
                    partners (name),
                    visit_packages (name),
                    projects (name),
                    profiles:client_id (full_name)
                `)
                .eq('organization_id', profile!.organization_id!)
                .order('date', { ascending: false })

            if (error) throw error
            // @ts-ignore
            setVisits(data || [])
        } catch (error) {
            console.error('Error fetching visits:', error)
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
                date: formData.date,
                location: formData.location,
                notes: formData.notes,
                partner_id: formData.partner_id === "none" ? null : formData.partner_id,
                package_id: formData.package_id === "none" ? null : formData.package_id,
                project_id: formData.project_id === "none" ? null : formData.project_id,
                status: formData.status
            }

            if (editingVisit) {
                const { error } = await supabase
                    .from('visits')
                    .update(payload)
                    .eq('id', editingVisit.id)
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('visits')
                    .insert(payload)
                if (error) throw error

                // If linked to a package, verify if we should decrement remaining visits logic
                // This logic normally resides in backend triggers or here. For MVP, we'll keep it simple.
            }

            setIsDialogOpen(false)
            setEditingVisit(null)
            setFormData({
                date: new Date().toISOString().split('T')[0],
                location: "",
                notes: "",
                partner_id: "none",
                package_id: "none",
                project_id: "none",
                status: "completed"
            })
            fetchData()
        } catch (error) {
            console.error('Error saving visit:', error)
            alert('Erro ao salvar visita')
        }
    }

    function handleEdit(visit: Visit) {
        setEditingVisit(visit)
        setFormData({
            date: visit.date.split('T')[0],
            location: visit.location || "",
            notes: visit.notes || "",
            partner_id: visit.partner_id || "none",
            package_id: visit.package_id || "none",
            project_id: visit.project_id || "none",
            status: visit.status || "completed"
        })
        setIsDialogOpen(true)
    }

    async function handleDelete(id: string) {
        if (!confirm('Tem certeza que deseja excluir esta visita?')) return
        try {
            const { error } = await supabase.from('visits').delete().eq('id', id)
            if (error) throw error
            fetchData()
        } catch (error) {
            console.error('Error deleting visit:', error)
        }
    }

    const filteredVisits = visits.filter(v =>
        v.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.partners?.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Visitas</h1>
                    <p className="text-slate-500 mt-1">Registro de visitas técnicas, comerciais e acompanhamentos.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) {
                        setEditingVisit(null)
                        setFormData({
                            date: new Date().toISOString().split('T')[0],
                            location: "",
                            notes: "",
                            partner_id: "none",
                            package_id: "none",
                            project_id: "none",
                            status: "completed"
                        })
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="bg-slate-900 text-white hover:bg-slate-800">
                            <Plus className="mr-2 h-4 w-4" />
                            Registrar Visita
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-xl">
                        <DialogHeader>
                            <DialogTitle>{editingVisit ? 'Editar Visita' : 'Registrar Visita'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="date">Data</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={formData.date}
                                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                                        required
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
                                            <SelectItem value="scheduled">Agendada</SelectItem>
                                            <SelectItem value="completed">Realizada</SelectItem>
                                            <SelectItem value="cancelled">Cancelada</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="location">Local</Label>
                                <Input
                                    id="location"
                                    value={formData.location}
                                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                                    placeholder="Endereço ou nome do local..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="partner">Parceiro (Opcional)</Label>
                                    <Select
                                        value={formData.partner_id}
                                        onValueChange={value => setFormData({ ...formData, partner_id: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Nenhum</SelectItem>
                                            {partners.map(p => (
                                                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="package">Pacote (Opcional)</Label>
                                    <Select
                                        value={formData.package_id}
                                        onValueChange={value => setFormData({ ...formData, package_id: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Nenhum</SelectItem>
                                            {packages.map(p => (
                                                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="project">Projeto (Opcional)</Label>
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
                                    placeholder="Detalhes sobre a visita..."
                                    className="resize-none h-24"
                                />
                            </div>

                            <DialogFooter>
                                <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white">
                                    {editingVisit ? 'Salvar Alterações' : 'Confirmar Visita'}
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
                    placeholder="Buscar visitas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead>Data</TableHead>
                            <TableHead>Local</TableHead>
                            <TableHead>Vinculado a</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-slate-500">
                                    Carregando visitas...
                                </TableCell>
                            </TableRow>
                        ) : filteredVisits.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-32 text-center">
                                    <div className="flex flex-col items-center justify-center text-slate-500">
                                        <MapPin className="h-8 w-8 mb-2 opacity-20" />
                                        <p>Nenhuma visita registrada.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredVisits.map((visit) => (
                                <TableRow key={visit.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <TableCell className="font-medium whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                            <span className="text-slate-700">{new Date(visit.date).toLocaleDateString()}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="text-slate-900">{visit.location || "Sem local"}</span>
                                            {visit.notes && (
                                                <span className="text-xs text-slate-400 truncate max-w-[200px]">{visit.notes}</span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            {visit.partners && (
                                                <Badge variant="outline" className="w-fit text-[10px] px-1 py-0 h-5 bg-blue-50 text-blue-700 border-blue-200">
                                                    Parceiro: {visit.partners.name}
                                                </Badge>
                                            )}
                                            {visit.projects && (
                                                <Badge variant="outline" className="w-fit text-[10px] px-1 py-0 h-5 bg-orange-50 text-orange-700 border-orange-200">
                                                    Proj: {visit.projects.name}
                                                </Badge>
                                            )}
                                            {visit.visit_packages && (
                                                <Badge variant="outline" className="w-fit text-[10px] px-1 py-0 h-5 bg-purple-50 text-purple-700 border-purple-200">
                                                    Pct: {visit.visit_packages.name}
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={`
                                            ${visit.status === 'completed' ? 'bg-green-100 text-green-700 hover:bg-green-200' : ''}
                                            ${visit.status === 'scheduled' ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : ''}
                                            ${visit.status === 'cancelled' ? 'bg-red-100 text-red-700 hover:bg-red-200' : ''}
                                        `}>
                                            {visit.status === 'completed' ? 'Realizada' :
                                                visit.status === 'scheduled' ? 'Agendada' : 'Cancelada'}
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
                                                <DropdownMenuItem onClick={() => handleEdit(visit)}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(visit.id)}>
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
