
import type { Database } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, AlertCircle } from "lucide-react"

type Phase = Database['public']['Tables']['project_phases']['Row']

export function ProjectTimeline({ phases }: { phases: Phase[] }) {
    // Filter phases with dates
    const phasesWithDates = phases.filter(p => p.start_date && p.end_date)

    if (phases.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-white/50 border-2 border-dashed rounded-3xl">
                <Calendar className="h-10 w-10 text-slate-300 mb-4" />
                <h3 className="text-lg font-medium text-slate-900">Nenhuma fase para exibir</h3>
                <p className="text-slate-500 text-sm">Crie fases no Kanban primeiro.</p>
            </div>
        )
    }

    if (phasesWithDates.length === 0) {
        return (
            <Card className="border-none shadow-sm bg-slate-50">
                <CardContent className="py-12 flex flex-col items-center text-center">
                    <AlertCircle className="h-8 w-8 text-slate-400 mb-3" />
                    <h3 className="font-semibold text-slate-900">Datas não definidas</h3>
                    <p className="text-slate-500 text-sm max-w-xs mt-1">
                        Para visualizar o cronograma, defina as datas de início e término nas fases do projeto.
                    </p>
                </CardContent>
            </Card>
        )
    }

    // Calculate timeline range
    const startDates = phasesWithDates.map(p => new Date(p.start_date!).getTime())
    const endDates = phasesWithDates.map(p => new Date(p.end_date!).getTime())
    const minDate = new Date(Math.min(...startDates))
    const maxDate = new Date(Math.max(...endDates))

    // Add some padding to the range (e.g., 7 days)
    minDate.setDate(minDate.getDate() - 7)
    maxDate.setDate(maxDate.getDate() + 7)

    const totalDuration = maxDate.getTime() - minDate.getTime()

    const getPosition = (dateStr: string | null) => {
        if (!dateStr) return 0
        const date = new Date(dateStr).getTime()
        return ((date - minDate.getTime()) / totalDuration) * 100
    }

    return (
        <div className="space-y-6">
            <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-white border-b border-slate-100 flex flex-row items-center justify-between px-6 py-4">
                    <div>
                        <CardTitle className="text-lg">Cronograma do Projeto</CardTitle>
                        <CardDescription>Visualização temporal das etapas e prazos.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="p-6 overflow-x-auto">
                    <div className="min-w-[800px] relative pt-10 pb-4">
                        {/* Time Grid Labels (Monthly simple) */}
                        <div className="absolute top-0 left-0 w-full flex justify-between px-2 text-[10px] text-slate-400 font-medium uppercase tracking-widest border-b border-slate-100 pb-2">
                            <span>{minDate.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })}</span>
                            <span>{maxDate.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })}</span>
                        </div>

                        {/* Phases Bars */}
                        <div className="space-y-6 mt-4">
                            {phases.map((phase) => {
                                const hasDates = phase.start_date && phase.end_date
                                const left = hasDates ? getPosition(phase.start_date) : 0
                                const width = hasDates ? getPosition(phase.end_date) - left : 0

                                return (
                                    <div key={phase.id} className="relative group">
                                        <div className="flex items-center gap-4 mb-1">
                                            <span className="text-xs font-semibold text-slate-700 min-w-[150px] truncate">
                                                {phase.name}
                                            </span>
                                            {!hasDates && (
                                                <Badge variant="outline" className="text-[9px] font-normal text-slate-400 border-dashed">
                                                    Sem datas definidas
                                                </Badge>
                                            )}
                                        </div>

                                        <div className="h-3 w-full bg-slate-100 rounded-full relative overflow-hidden">
                                            {hasDates && (
                                                <div
                                                    className={`absolute h-full rounded-full transition-all duration-500 ease-out shadow-sm ${getStatusColor(phase.status)}`}
                                                    style={{
                                                        left: `${left}%`,
                                                        width: `${Math.max(width, 2)}%`
                                                    }}
                                                >
                                                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                            )}
                                        </div>

                                        {hasDates && (
                                            <div
                                                className="absolute text-[9px] text-slate-400 mt-1"
                                                style={{ left: `${left}%` }}
                                            >
                                                {new Date(phase.start_date!).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} - {new Date(phase.end_date!).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>

                        {/* Today Marker */}
                        {new Date() > minDate && new Date() < maxDate && (
                            <div
                                className="absolute top-0 bottom-0 w-px bg-red-400 z-10"
                                style={{ left: `${getPosition(new Date().toISOString())}%` }}
                            >
                                <div className="absolute top-0 -translate-x-1/2 bg-red-400 text-white text-[8px] px-1 rounded">Hoje</div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

function getStatusColor(status: string | null) {
    switch (status) {
        case 'completed': return 'bg-slate-900'
        case 'approved': return 'bg-green-500'
        case 'in_review': return 'bg-purple-500'
        case 'in_progress': return 'bg-blue-500'
        default: return 'bg-slate-300'
    }
}
