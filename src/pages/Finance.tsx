import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"
import { Plus, Search, ArrowUpCircle, ArrowDownCircle, Wallet, Calendar, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { useAuthStore } from "@/stores/auth-store"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { cn } from "@/lib/utils"

type Transaction = Database['public']['Tables']['financial_transactions']['Row'] & {
    projects?: { name: string } | null
}

type Project = { id: string, name: string }

export default function Finance() {
    const { profile } = useAuthStore()
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [projects, setProjects] = useState<Project[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)

    // Form states
    const [formData, setFormData] = useState({
        description: "",
        amount: "",
        type: "expense" as "income" | "expense",
        category: "",
        project_id: "none",
        due_date: new Date().toISOString().split('T')[0],
        status: "pending" as "pending" | "paid" | "overdue" | "cancelled"
    })

    useEffect(() => {
        if (profile?.organization_id) {
            fetchData()
        }
    }, [profile?.organization_id])

    async function fetchData() {
        setIsLoading(true)
        try {
            // Fetch Transactions
            const { data: transactionsData, error: transactionsError } = await supabase
                .from('financial_transactions')
                .select(`
                    *,
                    projects (name)
                `)
                .eq('organization_id', profile!.organization_id!)
                .order('due_date', { ascending: false })

            if (transactionsError) throw transactionsError

            // Fetch Projects for dropdown
            const { data: projectsData, error: projectsError } = await supabase
                .from('projects')
                .select('id, name')
                .eq('organization_id', profile!.organization_id!)
                .order('name')

            if (projectsError) throw projectsError

            setTransactions(transactionsData || [])
            setProjects(projectsData || [])
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const filteredTransactions = transactions.filter(t =>
        t.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.projects?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    // Calculate totals
    const totalIncome = transactions
        .filter(t => t.type === 'income' && t.status === 'paid')
        .reduce((sum, t) => sum + Number(t.amount), 0)

    const totalExpense = transactions
        .filter(t => t.type === 'expense' && t.status === 'paid')
        .reduce((sum, t) => sum + Number(t.amount), 0)

    const balance = totalIncome - totalExpense

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!profile?.organization_id) return

        try {
            const payload: any = {
                organization_id: profile.organization_id,
                description: formData.description,
                amount: parseFloat(formData.amount),
                type: formData.type,
                category: formData.category,
                due_date: formData.due_date,
                status: formData.status,
                project_id: formData.project_id === "none" ? null : formData.project_id
            }

            if (editingTransaction) {
                const { error } = await supabase
                    .from('financial_transactions')
                    .update(payload)
                    .eq('id', editingTransaction.id)
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('financial_transactions')
                    .insert([payload])
                if (error) throw error
            }

            setIsDialogOpen(false)
            setEditingTransaction(null)
            fetchData()
        } catch (error) {
            console.error('Error saving transaction:', error)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Tem certeza que deseja excluir esta transação?')) return

        try {
            const { error } = await supabase
                .from('financial_transactions')
                .delete()
                .eq('id', id)
            if (error) throw error
            fetchData()
        } catch (error) {
            console.error('Error deleting transaction:', error)
        }
    }

    function openEditDialog(transaction: Transaction) {
        setEditingTransaction(transaction)
        setFormData({
            description: transaction.description,
            amount: transaction.amount.toString(),
            type: transaction.type,
            category: transaction.category || "",
            project_id: transaction.project_id || "none",
            due_date: transaction.due_date.split('T')[0],
            status: transaction.status || "pending"
        })
        setIsDialogOpen(true)
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Financeiro</h1>
                    <p className="text-slate-500 mt-1">Controle suas receitas e despesas.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) {
                        setEditingTransaction(null)
                        setFormData({
                            description: "",
                            amount: "",
                            type: "expense",
                            category: "",
                            project_id: "none",
                            due_date: new Date().toISOString().split('T')[0],
                            status: "pending"
                        })
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="bg-slate-900 text-white hover:bg-slate-800">
                            <Plus className="mr-2 h-4 w-4" />
                            Nova Transação
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingTransaction ? 'Editar Transação' : 'Nova Transação'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Tipo</Label>
                                    <Select
                                        value={formData.type}
                                        onValueChange={(val: "income" | "expense") => setFormData({ ...formData, type: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="income">Receita</SelectItem>
                                            <SelectItem value="expense">Despesa</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Status</Label>
                                    <Select
                                        value={formData.status}
                                        onValueChange={(val: any) => setFormData({ ...formData, status: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">Pendente</SelectItem>
                                            <SelectItem value="paid">Pago</SelectItem>
                                            <SelectItem value="overdue">Atrasado</SelectItem>
                                            <SelectItem value="cancelled">Cancelado</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Descrição</Label>
                                <Input
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Ex: Pagamento Cliente X"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="amount">Valor (R$)</Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        step="0.01"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        placeholder="0,00"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="due_date">Data de Vencimento</Label>
                                    <Input
                                        id="due_date"
                                        type="date"
                                        value={formData.due_date}
                                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Categoria</Label>
                                <Input
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    placeholder="Ex: Consultoria, Aluguel"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Projeto (Opcional)</Label>
                                <Select
                                    value={formData.project_id}
                                    onValueChange={(val) => setFormData({ ...formData, project_id: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione um projeto..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Nenhum</SelectItem>
                                        {projects.map(project => (
                                            <SelectItem key={project.id} value={project.id}>
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <DialogFooter>
                                <Button type="submit" className="bg-slate-900 text-white hover:bg-slate-800">
                                    {editingTransaction ? 'Salvar' : 'Criar'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Compact Stats & Search Row */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {/* Income Card */}
                <div className="rounded-xl border bg-white p-4 shadow-sm flex flex-col gap-1">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <ArrowUpCircle className="h-4 w-4 text-green-600" />
                        Receitas
                    </span>
                    <div className="text-xl font-bold text-slate-900">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalIncome)}
                    </div>
                </div>

                {/* Expense Card */}
                <div className="rounded-xl border bg-white p-4 shadow-sm flex flex-col gap-1">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <ArrowDownCircle className="h-4 w-4 text-red-600" />
                        Despesas
                    </span>
                    <div className="text-xl font-bold text-slate-900">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalExpense)}
                    </div>
                </div>

                {/* Balance Card */}
                <div className="rounded-xl border bg-white p-4 shadow-sm flex flex-col gap-1">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <Wallet className="h-4 w-4 text-blue-600" />
                        Saldo
                    </span>
                    <div className={cn("text-xl font-bold", balance >= 0 ? "text-green-600" : "text-red-600")}>
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(balance)}
                    </div>
                </div>

                {/* Search Card */}
                <div className="rounded-xl border bg-white p-3 shadow-sm flex items-center">
                    <div className="relative w-full">
                        <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            placeholder="Buscar transações..."
                            className="pl-9 h-9 bg-slate-50 border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-md border bg-white shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Descrição</TableHead>
                            <TableHead>Categoria</TableHead>
                            <TableHead>Projeto</TableHead>
                            <TableHead>Vencimento</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center">
                                    Carregando...
                                </TableCell>
                            </TableRow>
                        ) : filteredTransactions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-32 text-center text-slate-500">
                                    Nenhuma transação encontrada.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredTransactions.map((transaction) => (
                                <TableRow key={transaction.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            {transaction.type === 'income' ? (
                                                <ArrowUpCircle className="h-4 w-4 text-green-500" />
                                            ) : (
                                                <ArrowDownCircle className="h-4 w-4 text-red-500" />
                                            )}
                                            {transaction.description}
                                        </div>
                                    </TableCell>
                                    <TableCell>{transaction.category || '-'}</TableCell>
                                    <TableCell>{transaction.projects?.name || '-'}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-3 w-3 text-slate-400" />
                                            {new Date(transaction.due_date).toLocaleDateString('pt-BR')}
                                        </div>
                                    </TableCell>
                                    <TableCell className={cn(
                                        "font-mono font-medium",
                                        transaction.type === 'income' ? "text-green-600" : "text-red-600"
                                    )}>
                                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(transaction.amount)}
                                    </TableCell>
                                    <TableCell>
                                        <span className={cn(
                                            "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
                                            transaction.status === 'paid' && "bg-green-100 text-green-700",
                                            transaction.status === 'pending' && "bg-yellow-100 text-yellow-700",
                                            transaction.status === 'overdue' && "bg-red-100 text-red-700",
                                            transaction.status === 'cancelled' && "bg-slate-100 text-slate-700",
                                        )}>
                                            {transaction.status === 'paid' && 'Pago'}
                                            {transaction.status === 'pending' && 'Pendente'}
                                            {transaction.status === 'overdue' && 'Atrasado'}
                                            {transaction.status === 'cancelled' && 'Cancelado'}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Ações</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => openEditDialog(transaction)}>
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-red-600"
                                                    onClick={() => handleDelete(transaction.id)}
                                                >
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
