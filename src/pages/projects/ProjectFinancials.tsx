import type { Database } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table"
import {
    DollarSign,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    Filter
} from "lucide-react"
import { NewTransactionDialog } from "./NewTransactionDialog"

type Transaction = Database['public']['Tables']['financial_transactions']['Row']

export function ProjectFinancials({ projectId, initialTransactions, budgetTotal, onUpdate }: {
    projectId: string,
    initialTransactions: Transaction[],
    budgetTotal: number | null,
    onUpdate: () => void
}) {
    const totalIncome = initialTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0)

    const totalExpense = initialTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0)

    const balance = totalIncome - totalExpense
    const margin = totalIncome > 0 ? (balance / totalIncome) * 100 : 0

    return (
        <div className="space-y-6">
            {/* Financial Summary Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-l-4 border-l-green-500 overflow-hidden relative">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-slate-500">Total Recebido</CardTitle>
                        <div className="h-8 w-8 rounded-full bg-green-50 flex items-center justify-center">
                            <ArrowUpRight className="h-4 w-4 text-green-600" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalIncome)}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Entradas acumuladas</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-red-500 overflow-hidden relative">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-slate-500">Total Pago</CardTitle>
                        <div className="h-8 w-8 rounded-full bg-red-50 flex items-center justify-center">
                            <ArrowDownRight className="h-4 w-4 text-red-600" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalExpense)}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Saídas acumuladas</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-slate-900 overflow-hidden relative">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-slate-500">Saldo Projeto</CardTitle>
                        <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                            <DollarSign className="h-4 w-4 text-slate-900" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${balance >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(balance)}
                        </div>
                        <div className="flex flex-col gap-1 mt-1">
                            <Badge variant={balance >= 0 ? 'secondary' : 'destructive'} className="text-[10px] px-1.5 py-0 w-fit">
                                {margin.toFixed(1)}% Margem
                            </Badge>
                            {budgetTotal && (
                                <div className="text-[10px] text-slate-500 flex justify-between items-center mt-1">
                                    <span>Gasto vs Orçamento:</span>
                                    <span className="font-semibold">
                                        {Math.round((totalExpense / budgetTotal) * 100)}%
                                    </span>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Transactions Table Card */}
            <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between bg-white border-b border-slate-100 px-6 py-4">
                    <div>
                        <CardTitle className="text-lg">Fluxo de Caixa</CardTitle>
                        <CardDescription>Todas as movimentações financeiras do projeto</CardDescription>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="h-9">
                            <Filter className="mr-2 h-4 w-4" /> Filtrar
                        </Button>
                        <NewTransactionDialog projectId={projectId} onTransactionCreated={onUpdate} />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow>
                                <TableHead className="pl-6">Data</TableHead>
                                <TableHead>Descrição</TableHead>
                                <TableHead>Categoria</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right pr-6">Valor</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {initialTransactions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                                        Nenhuma transação registrada.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                initialTransactions.map((t) => (
                                    <TableRow key={t.id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="pl-6">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-slate-400" />
                                                <span className="text-sm">{new Date(t.due_date).toLocaleDateString('pt-BR')}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium text-slate-900 underline decoration-slate-200 underline-offset-4 decoration-1">
                                            {t.description}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="font-normal text-[10px] uppercase tracking-wider bg-white">
                                                {t.category || 'Geral'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={t.status} />
                                        </TableCell>
                                        <TableCell className={`text-right pr-6 font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-slate-900'}`}>
                                            {t.type === 'income' ? '+' : '-'} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(t.amount))}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}

function StatusBadge({ status }: { status: string | null }) {
    const config = {
        pending: { label: 'Pendente', class: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
        paid: { label: 'Pago', class: 'bg-green-50 text-green-700 border-green-200' },
        overdue: { label: 'Atrasado', class: 'bg-red-50 text-red-700 border-red-200' },
        cancelled: { label: 'Cancelado', class: 'bg-slate-50 text-slate-500 border-slate-200' },
    }

    const { label, class: className } = config[status as keyof typeof config] || config.pending

    return (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border ${className}`}>
            {label}
        </span>
    )
}
