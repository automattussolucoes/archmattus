
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"
import { Plus, Search, Package, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { useAuthStore } from "@/stores/auth-store"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

type VisitPackage = Database['public']['Tables']['visit_packages']['Row']

export default function VisitPackages() {
    const { profile } = useAuthStore()
    const [packages, setPackages] = useState<VisitPackage[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingPackage, setEditingPackage] = useState<VisitPackage | null>(null)

    // Form states
    const [formData, setFormData] = useState({
        name: "",
        total_visits: "5",
        price: "",
        start_date: "",
        end_date: "",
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
                .from('visit_packages')
                .select('*')
                .eq('organization_id', profile!.organization_id!)
                .order('created_at', { ascending: false })

            if (error) throw error
            setPackages(data || [])
        } catch (error) {
            console.error('Error fetching packages:', error)
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!profile?.organization_id) return

        try {
            const visits = parseInt(formData.total_visits) || 0
            const payload = {
                organization_id: profile.organization_id,
                name: formData.name,
                total_visits: visits,
                remaining_visits: visits, // Initially equals total
                price: formData.price ? parseFloat(formData.price) : null,
                start_date: formData.start_date || null,
                end_date: formData.end_date || null,
                status: 'active'
            }

            if (editingPackage) {
                const { error } = await supabase
                    .from('visit_packages')
                    .update({
                        name: payload.name,
                        total_visits: payload.total_visits,
                        price: payload.price,
                        start_date: payload.start_date,
                        end_date: payload.end_date
                    })
                    .eq('id', editingPackage.id)
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('visit_packages')
                    .insert(payload)
                if (error) throw error
            }

            setIsDialogOpen(false)
            setEditingPackage(null)
            setFormData({ name: "", total_visits: "5", price: "", start_date: "", end_date: "" })
            fetchData()
        } catch (error) {
            console.error('Error saving package:', error)
            alert('Erro ao salvar pacote')
        }
    }

    function handleEdit(pkg: VisitPackage) {
        setEditingPackage(pkg)
        setFormData({
            name: pkg.name,
            total_visits: pkg.total_visits.toString(),
            price: pkg.price?.toString() || "",
            start_date: pkg.start_date ? pkg.start_date.split('T')[0] : "",
            end_date: pkg.end_date ? pkg.end_date.split('T')[0] : ""
        })
        setIsDialogOpen(true)
    }

    async function handleDelete(id: string) {
        if (!confirm('Tem certeza que deseja excluir este pacote?')) return
        try {
            const { error } = await supabase.from('visit_packages').delete().eq('id', id)
            if (error) throw error
            fetchData()
        } catch (error) {
            console.error('Error deleting package:', error)
            alert('Erro ao excluir. Verifique se existem visitas vinculadas.')
        }
    }

    const filteredPackages = packages.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Pacotes de Visitas</h1>
                    <p className="text-slate-500 mt-1">Gerencie os pacotes de visitas contratados.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) {
                        setEditingPackage(null)
                        setFormData({ name: "", total_visits: "5", price: "", start_date: "", end_date: "" })
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="bg-slate-900 text-white hover:bg-slate-800">
                            <Plus className="mr-2 h-4 w-4" />
                            Novo Pacote
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingPackage ? 'Editar Pacote' : 'Novo Pacote'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Nome do Pacote</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="Ex: Pacote Acompanhamento de Obras"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="total_visits">Total de Visitas</Label>
                                    <Input
                                        id="total_visits"
                                        type="number"
                                        min="1"
                                        value={formData.total_visits}
                                        onChange={e => setFormData({ ...formData, total_visits: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="price">Valor (R$)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="start_date">Data Início</Label>
                                    <Input
                                        id="start_date"
                                        type="date"
                                        value={formData.start_date}
                                        onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="end_date">Data Fim (Validade)</Label>
                                    <Input
                                        id="end_date"
                                        type="date"
                                        value={formData.end_date}
                                        onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                                    />
                                </div>
                            </div>

                            <DialogFooter>
                                <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white">
                                    {editingPackage ? 'Salvar Alterações' : 'Criar Pacote'}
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
                    placeholder="Buscar pacotes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead className="w-[300px]">Pacote</TableHead>
                            <TableHead>Visitas (Restantes/Total)</TableHead>
                            <TableHead>Validade</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-slate-500">
                                    Carregando pacotes...
                                </TableCell>
                            </TableRow>
                        ) : filteredPackages.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-32 text-center">
                                    <div className="flex flex-col items-center justify-center text-slate-500">
                                        <Package className="h-8 w-8 mb-2 opacity-20" />
                                        <p>Nenhum pacote encontrado.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredPackages.map((pkg) => (
                                <TableRow key={pkg.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <TableCell className="font-medium">
                                        <span className="text-slate-900">{pkg.name}</span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary" className="font-mono">
                                            {pkg.remaining_visits} / {pkg.total_visits}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm text-slate-600">
                                            {pkg.end_date ? new Date(pkg.end_date).toLocaleDateString() : 'Sem validade'}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm text-slate-900 font-medium">
                                            {pkg.price ? `R$ ${pkg.price.toFixed(2)}` : '-'}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <MoreHorizontal className="h-4 w-4 text-slate-500" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleEdit(pkg)}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(pkg.id)}>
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
