import { useState } from "react"
import type { Database } from "@/types/database"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, MoreHorizontal, CheckCircle2, Clock, PlayCircle, Eye, Check, Kanban, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

type Phase = Database['public']['Tables']['project_phases']['Row']
type PhaseStatus = Database['public']['Enums']['phase_status']

const STATUS_COLUMNS: { status: PhaseStatus; label: string; icon: any; color: string }[] = [
    { status: 'pending', label: 'Pendentes', icon: Clock, color: 'border-t-slate-300' },
    { status: 'in_progress', label: 'Em Execução', icon: PlayCircle, color: 'border-t-blue-500' },
    { status: 'in_review', label: 'Em Revisão', icon: Eye, color: 'border-t-purple-500' },
    { status: 'approved', label: 'Aprovados', icon: Check, color: 'border-t-green-500' },
    { status: 'completed', label: 'Concluídos', icon: CheckCircle2, color: 'border-t-slate-900' },
]

export function ProjectPhases({ projectId, initialPhases, onUpdate }: {
    projectId: string,
    initialPhases: Phase[],
    onUpdate: () => void
}) {
    const [loading, setLoading] = useState<string | null>(null)

    const updatePhaseStatus = async (phaseId: string, newStatus: PhaseStatus) => {
        setLoading(phaseId)
        try {
            const { error } = await supabase
                .from('project_phases')
                .update({ status: newStatus })
                .eq('id', phaseId)

            if (error) throw error
            onUpdate()
        } catch (err) {
            console.error(err)
            alert("Erro ao atualizar fase")
        } finally {
            setLoading(null)
        }
    }

    const createDefaultPhases = async () => {
        setLoading('defaults')
        const defaultPhases = [
            { name: 'Estudo Preliminar', order_index: 0, status: 'in_progress' as PhaseStatus },
            { name: 'Anteprojeto', order_index: 1, status: 'pending' as PhaseStatus },
            { name: 'Projeto Legal', order_index: 2, status: 'pending' as PhaseStatus },
            { name: 'Projeto Executivo', order_index: 3, status: 'pending' as PhaseStatus },
            { name: 'Acompanhamento de Obra', order_index: 4, status: 'pending' as PhaseStatus },
        ]

        try {
            const { error } = await supabase
                .from('project_phases')
                .insert(defaultPhases.map(p => ({ ...p, project_id: projectId })))

            if (error) throw error
            onUpdate()
        } catch (err) {
            console.error(err)
            alert("Erro ao criar fases padrão")
        } finally {
            setLoading(null)
        }
    }

    if (initialPhases.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-3xl bg-white/50">
                <div className="h-16 w-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                    <Kanban className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900">Nenhuma fase definida</h3>
                <p className="text-slate-500 mt-2 max-w-xs text-center">
                    Comece definindo o fluxo de trabalho para este projeto arquitetônico.
                </p>
                <div className="flex gap-3 mt-8">
                    <Button variant="outline" className="rounded-full shadow-sm">
                        <Plus className="mr-2 h-4 w-4" /> Criar Fase Personalizada
                    </Button>
                    <Button
                        className="bg-slate-900 rounded-full shadow-lg hover:shadow-xl transition-all"
                        onClick={createDefaultPhases}
                        disabled={loading === 'defaults'}
                    >
                        {loading === 'defaults' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />}
                        Gerar Fases Padrão
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex gap-6 overflow-x-auto pb-6 -mx-1 px-1 min-h-[500px]">
            {STATUS_COLUMNS.map((column) => {
                const columnPhases = initialPhases.filter(p => (p.status || 'pending') === column.status)
                const Icon = column.icon

                return (
                    <div key={column.status} className="flex-shrink-0 w-80 space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <div className="flex items-center gap-2">
                                <div className={`p-1.5 rounded-md bg-white border shadow-sm`}>
                                    <Icon className="h-4 w-4" />
                                </div>
                                <h3 className="font-semibold text-sm text-slate-700 uppercase tracking-wider">
                                    {column.label}
                                </h3>
                                <Badge variant="secondary" className="ml-1 bg-white border">
                                    {columnPhases.length}
                                </Badge>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className={`space-y-3 p-2 rounded-xl bg-slate-100/50 border-t-4 ${column.color} min-h-[200px]`}>
                            {columnPhases.map((phase) => (
                                <Card key={phase.id} className="group overflow-hidden border-none shadow-sm hover:shadow-md transition-all cursor-pointer">
                                    <CardContent className="p-4 space-y-3">
                                        <div className="flex justify-between items-start">
                                            <h4 className="font-semibold text-sm text-slate-900 line-clamp-2 leading-snug">
                                                {phase.name}
                                            </h4>
                                            <button className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </button>
                                        </div>

                                        {phase.description && (
                                            <p className="text-xs text-slate-500 line-clamp-2">
                                                {phase.description}
                                            </p>
                                        )}

                                        <div className="flex items-center justify-between pt-2">
                                            <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {phase.end_date ? new Date(phase.end_date).toLocaleDateString('pt-BR') : 'Sem data'}
                                            </div>

                                            <div className="flex gap-1">
                                                {column.status !== 'completed' && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 px-2 text-[10px] hover:bg-slate-200"
                                                        onClick={() => {
                                                            const nextStatusIdx = STATUS_COLUMNS.findIndex(c => c.status === column.status) + 1
                                                            if (nextStatusIdx < STATUS_COLUMNS.length) {
                                                                updatePhaseStatus(phase.id, STATUS_COLUMNS[nextStatusIdx].status)
                                                            }
                                                        }}
                                                        disabled={loading === phase.id}
                                                    >
                                                        {loading === phase.id ? "..." : "Avançar"}
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}

                            {columnPhases.length === 0 && (
                                <div className="h-20 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-lg">
                                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Vazio</span>
                                </div>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
