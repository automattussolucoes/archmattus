
import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { useAuthStore } from "@/stores/auth-store"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Loader2, Plus } from "lucide-react"

interface NewTransactionDialogProps {
    projectId: string
    onTransactionCreated: () => void
    children?: React.ReactNode
}

export function NewTransactionDialog({ projectId, onTransactionCreated, children }: NewTransactionDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const { profile } = useAuthStore()

    const [formData, setFormData] = useState({
        type: "income",
        description: "",
        amount: "",
        due_date: new Date().toISOString().split('T')[0],
        category: "Honorários"
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!profile?.organization_id) return

        setLoading(true)
        try {
            const { error } = await supabase
                .from('financial_transactions')
                .insert({
                    project_id: projectId,
                    organization_id: profile.organization_id,
                    type: formData.type as 'income' | 'expense',
                    description: formData.description,
                    amount: Number(formData.amount),
                    due_date: formData.due_date,
                    category: formData.category,
                    status: 'pending'
                })

            if (error) throw error

            setOpen(false)
            setFormData({
                type: "income",
                description: "",
                amount: "",
                due_date: new Date().toISOString().split('T')[0],
                category: "Honorários"
            })
            onTransactionCreated()
        } catch (err: any) {
            alert("Erro ao criar transação: " + err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children || (
                    <Button size="sm" className="bg-slate-900">
                        <Plus className="mr-2 h-4 w-4" /> Nova Transação
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Nova Transação</DialogTitle>
                    <DialogDescription>
                        Registre uma nova entrada ou saída para o controle financeiro do projeto.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="type" className="text-right text-xs">Tipo</Label>
                        <div className="col-span-3">
                            <Select
                                value={formData.type}
                                onValueChange={(v) => setFormData({ ...formData, type: v })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione o tipo" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="income">Entrada (Receita)</SelectItem>
                                    <SelectItem value="expense">Saída (Despesa)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="description" className="text-right text-xs">Descrição</Label>
                        <Input
                            id="description"
                            className="col-span-3"
                            placeholder="Ex: Primeira parcela honorários"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="amount" className="text-right text-xs">Valor (R$)</Label>
                        <Input
                            id="amount"
                            type="number"
                            step="0.01"
                            className="col-span-3"
                            placeholder="0,00"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="due_date" className="text-right text-xs">Vencimento</Label>
                        <Input
                            id="due_date"
                            type="date"
                            className="col-span-3"
                            value={formData.due_date}
                            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="category" className="text-right text-xs">Categoria</Label>
                        <div className="col-span-3">
                            <Select
                                value={formData.category}
                                onValueChange={(v) => setFormData({ ...formData, category: v })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione a categoria" />
                                </SelectTrigger>
                                <SelectContent>
                                    {formData.type === 'income' ? (
                                        <>
                                            <SelectItem value="Honorários">Honorários</SelectItem>
                                            <SelectItem value="Consultoria">Consultoria</SelectItem>
                                            <SelectItem value="Acompanhamento">Acompanhamento</SelectItem>
                                            <SelectItem value="Outros">Outros</SelectItem>
                                        </>
                                    ) : (
                                        <>
                                            <SelectItem value="Materiais">Materiais</SelectItem>
                                            <SelectItem value="Mão de Obra">Mão de Obra</SelectItem>
                                            <SelectItem value="Taxas/Licenças">Taxas/Licenças</SelectItem>
                                            <SelectItem value="Terceirizados">Terceirizados</SelectItem>
                                            <SelectItem value="Outros">Outros</SelectItem>
                                        </>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="submit" className="w-full bg-slate-900" disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Salvar Transação
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
