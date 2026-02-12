import { useProjects } from "@/hooks/useProjects"
import { NewProjectDialog } from "@/pages/projects/NewProjectDialog"
import { Building2, Calendar, MapPin, TrendingUp, Loader2 } from "lucide-react"
import { Link } from "react-router-dom"

export default function Projects() {
    const { projects, loading, refetch } = useProjects()

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight">Projetos</h1>
                    <p className="text-slate-600 mt-1">Gerencie todos os seus projetos em um só lugar</p>
                </div>
                <NewProjectDialog onProjectCreated={refetch}>
                    <button className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors">
                        <Building2 className="mr-2 h-4 w-4" />
                        Novo Projeto
                    </button>
                </NewProjectDialog>
            </div>

            {/* Projects Grid */}
            {projects.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
                    <Building2 className="mx-auto h-12 w-12 text-slate-400" />
                    <h3 className="mt-4 text-lg font-semibold">Nenhum projeto criado</h3>
                    <p className="mt-2 text-sm text-slate-600">
                        Comece criando seu primeiro projeto arquitetônico
                    </p>
                    <NewProjectDialog onProjectCreated={refetch}>
                        <button className="mt-4 inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors">
                            Criar Primeiro Projeto
                        </button>
                    </NewProjectDialog>
                </div>
            ) : (
                <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {projects.map((project) => (
                        <div key={project.id} className="group relative flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md hover:border-slate-300">
                            <Link to={`/projects/${project.id}`} className="block">
                                {/* Compact Cover Image */}
                                <div className="h-28 w-full bg-slate-100 relative overflow-hidden">
                                    {project.cover_image_url ? (
                                        <img
                                            src={project.cover_image_url}
                                            alt={project.name}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center bg-slate-50">
                                            <Building2 className="h-8 w-8 text-slate-300" />
                                        </div>
                                    )}

                                    {/* Status Badge - Floating compact */}
                                    <div className="absolute top-2 right-2">
                                        <StatusBadge status={project.status} />
                                    </div>
                                </div>

                                {/* Compact Content */}
                                <div className="p-3 flex flex-col gap-2">
                                    <div>
                                        <h3 className="font-semibold text-sm text-slate-900 truncate" title={project.name}>
                                            {project.name}
                                        </h3>
                                        <p className="text-xs text-slate-500 truncate" title={project.client_name || ''}>
                                            {project.client_name || 'Sem cliente'}
                                        </p>
                                    </div>

                                    {/* Metrics Row */}
                                    <div className="grid grid-cols-2 gap-2 py-2 border-y border-slate-100">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-600" title="Área">
                                            <TrendingUp className="h-3 w-3 text-slate-400" />
                                            <span>{project.area_sqm ? `${project.area_sqm}m²` : '-'}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-600" title="Data de Início">
                                            <Calendar className="h-3 w-3 text-slate-400" />
                                            <span>{project.start_date ? new Date(project.start_date).toLocaleDateString('pt-BR') : '-'}</span>
                                        </div>
                                    </div>

                                    {/* Location & Budget */}
                                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                                        <div className="flex items-center gap-1 truncate" title={project.address || ''}>
                                            <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                                            <span className="truncate max-w-[100px]">{project.address || 'Sem endereço'}</span>
                                        </div>

                                        {project.budget_total && (
                                            <div className="font-medium text-slate-900 shrink-0">
                                                {new Intl.NumberFormat('pt-BR', {
                                                    style: 'currency',
                                                    currency: 'BRL',
                                                    maximumFractionDigits: 0
                                                }).format(Number(project.budget_total))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

function StatusBadge({ status }: { status: string | null }) {
    const statusConfig = {
        planning: { label: 'Planejamento', color: 'bg-blue-100 text-blue-700' },
        active: { label: 'Ativo', color: 'bg-green-100 text-green-700' },
        on_hold: { label: 'Pausado', color: 'bg-yellow-100 text-yellow-700' },
        completed: { label: 'Concluído', color: 'bg-slate-100 text-slate-700' },
        archived: { label: 'Arquivado', color: 'bg-slate-100 text-slate-500' },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.planning

    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`}>
            {config.label}
        </span>
    )
}
