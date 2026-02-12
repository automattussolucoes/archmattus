export default function Dashboard() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-heading font-bold tracking-tight">Visão Geral</h1>
                <p className="text-slate-600">Bem vindo ao seu escritório digital.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[
                    { label: "Projetos Ativos", value: "0", trend: "Comece criando um projeto" },
                    { label: "Fases Pendentes", value: "0", trend: "Nenhuma fase em andamento" },
                    { label: "Receita Prevista", value: "R$ 0", trend: "Configure seus projetos" },
                    { label: "Propostas", value: "0", trend: "Em breve" }
                ].map((stat, i) => (
                    <div key={i} className="rounded-xl border bg-white shadow-sm p-6">
                        <div className="text-sm font-medium text-slate-600">{stat.label}</div>
                        <div className="mt-2 text-2xl font-bold">{stat.value}</div>
                        <div className="text-xs text-slate-500 mt-1">{stat.trend}</div>
                    </div>
                ))}
            </div>

            <div className="rounded-xl border bg-white shadow-sm">
                <div className="p-6 border-b">
                    <h3 className="font-semibold leading-none tracking-tight">Projetos Recentes</h3>
                </div>
                <div className="p-6">
                    <div className="text-sm text-slate-500 text-center py-12">
                        Nenhum projeto encontrado. Comece criando um novo projeto.
                    </div>
                </div>
            </div>
        </div>
    )
}
