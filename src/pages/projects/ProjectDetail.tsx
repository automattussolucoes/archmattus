
import { useParams } from "react-router-dom"
import { useProjectDetail } from "@/hooks/useProjectDetail"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    LayoutDashboard,
    Kanban,
    Wallet,
    Calendar,
    MapPin,
    TrendingUp,
    Loader2,
    Building2,
    ArrowLeft,
    Paperclip
} from "lucide-react"
import { Link } from "react-router-dom"
import { ProjectPhases } from "@/pages/projects/ProjectPhases"
import { ProjectFinancials } from "@/pages/projects/ProjectFinancials"
import { ProjectDocuments } from "@/pages/projects/ProjectDocuments"
import { ProjectTimeline } from "@/pages/projects/ProjectTimeline"

export function ProjectDetail() {
    const { id } = useParams()
    const { project, phases, transactions, documents, loading, error, refetch } = useProjectDetail(id)

    if (loading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        )
    }

    if (error || !project) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-xl font-bold text-red-600">Erro ao carregar projeto</h2>
                <p className="text-slate-600 mt-2">{error || "Projeto não encontrado"}</p>
                <Link to="/projects" className="mt-4 inline-block text-slate-900 hover:underline">
                    &larr; Voltar para projetos
                </Link>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Breadcrumbs & Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <Link to="/projects" className="flex items-center text-sm text-slate-500 hover:text-slate-900 transition-colors mb-2">
                        <ArrowLeft className="mr-1 h-3 w-3" /> Voltar para projetos
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white shadow-lg">
                            <Building2 className="h-6 w-6" />
                        </div>
                        <h1 className="text-3xl font-heading font-bold tracking-tight">{project.name}</h1>
                    </div>
                </div>
            </div>

            {/* Quick Stats / Info Card */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="bg-white/50 backdrop-blur-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wider">Cliente</CardTitle>
                        <Building2 className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm font-semibold">{project.client_name || "Não informado"}</div>
                    </CardContent>
                </Card>
                <Card className="bg-white/50 backdrop-blur-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wider">Localização</CardTitle>
                        <MapPin className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm font-semibold truncate">{project.address || "Não informado"}</div>
                    </CardContent>
                </Card>
                <Card className="bg-white/50 backdrop-blur-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wider">Área</CardTitle>
                        <TrendingUp className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm font-semibold">{project.area_sqm ? `${project.area_sqm} m²` : "Não informado"}</div>
                    </CardContent>
                </Card>
                <Card className="bg-white/50 backdrop-blur-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wider">Status Geral</CardTitle>
                        <div className="h-2 w-2 rounded-full bg-green-500 ring-4 ring-green-100" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm font-semibold uppercase tracking-tight">{project.status}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="phases" className="space-y-4">
                <TabsList className="bg-slate-100 p-1 rounded-xl">
                    <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <LayoutDashboard className="mr-2 h-4 w-4" /> Visão Geral
                    </TabsTrigger>
                    <TabsTrigger value="phases" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <Kanban className="mr-2 h-4 w-4" /> Fases (Kanban)
                    </TabsTrigger>
                    <TabsTrigger value="timeline" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <Calendar className="mr-2 h-4 w-4" /> Cronograma
                    </TabsTrigger>
                    <TabsTrigger value="financials" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <Wallet className="mr-2 h-4 w-4" /> Financeiro
                    </TabsTrigger>
                    <TabsTrigger value="documents" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <Paperclip className="mr-2 h-4 w-4" /> Documentos
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                    <Card>
                        <CardHeader>
                            <CardTitle>Resumo do Projeto</CardTitle>
                            <CardDescription>Informações principais e atividades recentes.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <h4 className="text-sm font-semibold">Datas</h4>
                                    <div className="text-sm text-slate-600 flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        Início: {project.start_date ? new Date(project.start_date).toLocaleDateString('pt-BR') : 'N/A'}
                                    </div>
                                    <div className="text-sm text-slate-600 flex items-center gap-2">
                                        <Clock className="h-4 w-4" />
                                        Previsão: {project.estimated_end_date ? new Date(project.estimated_end_date).toLocaleDateString('pt-BR') : 'N/A'}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <h4 className="text-sm font-semibold">Fase Atual</h4>
                                    <div className="text-sm px-3 py-1 bg-slate-100 rounded-md inline-block font-medium">
                                        {phases.find(p => p.status === 'in_progress')?.name || 'Nenhuma fase ativa'}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="phases">
                    <ProjectPhases projectId={project.id} initialPhases={phases} onUpdate={refetch} />
                </TabsContent>

                <TabsContent value="financials">
                    <ProjectFinancials
                        projectId={project.id}
                        initialTransactions={transactions}
                        budgetTotal={project.budget_total}
                        onUpdate={refetch}
                    />
                </TabsContent>
                <TabsContent value="timeline">
                    <ProjectTimeline phases={phases} />
                </TabsContent>
                <TabsContent value="documents">
                    <ProjectDocuments
                        projectId={project.id}
                        phases={phases}
                        initialDocuments={documents}
                        onUpdate={refetch}
                    />
                </TabsContent>
            </Tabs>
        </div>
    )
}

function Clock(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
        </svg>
    )
}
