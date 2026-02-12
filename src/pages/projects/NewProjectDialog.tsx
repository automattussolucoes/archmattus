
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { useAuthStore } from "@/stores/auth-store"
import { Loader2, Plus } from "lucide-react"

export function NewProjectDialog({ children, onProjectCreated }: { children?: React.ReactNode, onProjectCreated?: () => void }) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const { profile } = useAuthStore()

    const [formData, setFormData] = useState({
        name: "",
        client_name: "",
        address: "",
        area_sqm: "",
        budget_total: "",
        start_date: new Date().toISOString().split('T')[0]
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        let currentOrgId = profile?.organization_id

        // Fallback: If profile is missing from store, try to fetch it directly once
        if (!currentOrgId) {
            setLoading(true)
            const { data: { session } } = await supabase.auth.getSession()
            if (session) {
                const { data: freshProfile } = await supabase
                    .from('profiles')
                    .select('organization_id')
                    .eq('id', session.user.id)
                    .single()

                if (freshProfile?.organization_id) {
                    currentOrgId = freshProfile.organization_id
                }
            }
        }

        if (!currentOrgId) {
            alert("Erro: Organização não detectada. Por favor, atualize a página (F5) para sincronizar seu acesso.")
            setLoading(false)
            return
        }

        setLoading(true)

        const { error } = await supabase
            .from('projects')
            .insert({
                organization_id: currentOrgId,
                name: formData.name,
                client_name: formData.client_name,
                address: formData.address,
                area_sqm: formData.area_sqm ? Number(formData.area_sqm) : null,
                budget_total: formData.budget_total ? Number(formData.budget_total) : null,
                start_date: formData.start_date
            })

        setLoading(false)

        if (error) {
            alert("Erro ao criar projeto: " + error.message)
        } else {
            setOpen(false)
            setFormData({
                name: "",
                client_name: "",
                address: "",
                area_sqm: "",
                budget_total: "",
                start_date: new Date().toISOString().split('T')[0]
            })
            if (onProjectCreated) onProjectCreated()
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children || (
                    <Button className="bg-slate-900 border-none hover:bg-black text-white shadow-lg">
                        <Plus className="mr-2 h-4 w-4" /> Novo Projeto
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] bg-white border-none shadow-2xl p-0 overflow-hidden rounded-3xl">
                {/* Visual Header Banner */}
                <div className="bg-slate-900 p-10 text-white relative">
                    <div className="absolute top-0 right-0 p-10 opacity-5 select-none transition-transform hover:scale-110">
                        <Plus className="h-32 w-32" />
                    </div>
                    <div className="relative z-10">
                        <h2 className="text-3xl font-heading font-bold text-white tracking-tight">Novo Projeto</h2>
                        <p className="text-slate-400 text-lg mt-2 font-light">
                            Transforme sua visão em uma estrutura gerenciável.
                        </p>
                    </div>
                </div>

                <div className="p-8 bg-white">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                                Nome da Obra / Projeto
                            </Label>
                            <Input
                                id="name"
                                placeholder="Ex: Loft Industrial Jundiaí"
                                className="h-14 border-slate-200 focus:border-slate-900 focus:ring-8 focus:ring-slate-50 transition-all bg-slate-50/50 text-base rounded-xl px-5"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="client" className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                                    Cliente
                                </Label>
                                <Input
                                    id="client"
                                    placeholder="Nome do cliente"
                                    className="h-14 border-slate-200 bg-slate-50/50 rounded-xl px-5"
                                    value={formData.client_name}
                                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="area" className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                                    Área (m²)
                                </Label>
                                <Input
                                    id="area"
                                    type="number"
                                    placeholder="0"
                                    className="h-14 border-slate-200 bg-slate-50/50 rounded-xl px-5 text-center"
                                    value={formData.area_sqm}
                                    onChange={(e) => setFormData({ ...formData, area_sqm: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address" className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                                Localização
                            </Label>
                            <Input
                                id="address"
                                placeholder="Cidade, UF ou Endereço completo"
                                className="h-14 border-slate-200 bg-slate-50/50 rounded-xl px-5"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            />
                        </div>

                        <div className="pt-6">
                            <Button
                                type="submit"
                                className="w-full bg-slate-900 hover:bg-black text-white h-16 text-lg font-bold shadow-2xl rounded-2xl transition-all hover:scale-[1.01] active:scale-[0.99]"
                                disabled={loading}
                            >
                                {loading ? (
                                    <Loader2 className="mr-3 h-7 w-7 animate-spin" />
                                ) : (
                                    <Plus className="mr-3 h-6 w-6" />
                                )}
                                Criar Novo Projeto
                            </Button>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    )
}
