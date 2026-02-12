
import { useState } from "react"
import { ArrowRight, Building2, CheckCircle2, Loader2, Lock, UserPlus } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { Link, useNavigate } from "react-router-dom"

export default function Login() {
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault()
        if (!email || !password) return

        setIsLoading(true)
        setError("")

        try {
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (signInError) throw signInError
            navigate("/dashboard")
        } catch (err: any) {
            setError(err.message || "Erro ao realizar login")
        } finally {
            setIsLoading(false)
        }
    }



    return (
        <div className="flex min-h-screen w-full bg-background font-sans text-foreground">
            {/* LEFT COLUMN */}
            <div className="hidden lg:flex w-1/2 bg-slate-950 relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 to-slate-950/40"></div>

                {/* Visual texture element */}
                <div className="absolute inset-0 opacity-10 bg-[linear-gradient(45deg,#475569_1px,transparent_1px),linear-gradient(-45deg,#475569_1px,transparent_1px)] [background-size:20px_20px]"></div>

                <div className="relative z-10 max-w-lg text-white space-y-8">
                    <div className="h-14 w-14 rounded-xl bg-orange-500/10 backdrop-blur-md flex items-center justify-center mb-8 border border-orange-500/20 shadow-2xl">
                        <Building2 className="text-orange-500 h-7 w-7" />
                    </div>

                    <h1 className="font-heading text-6xl leading-tight font-bold tracking-tight text-white">
                        Arquitetura é <br />
                        <span className="text-orange-400">Projeto.</span>
                    </h1>

                    <p className="text-lg text-white/80 leading-relaxed font-light">
                        O sistema operacional para escritórios que entenderam que organização é a base da criatividade.
                    </p>

                    <div className="space-y-4 pt-4">
                        {['Gestão visual de fases', 'Financeiro por projeto', 'Aprovação do cliente'].map((item) => (
                            <div key={item} className="flex items-center gap-3">
                                <CheckCircle2 className="h-5 w-5 text-orange-400" />
                                <span className="font-medium text-white">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-24 bg-white relative">
                <div className="w-full max-w-md space-y-10">
                    <div className="space-y-3 text-center lg:text-left">
                        <div className="lg:hidden mx-auto h-12 w-12 rounded-lg bg-orange-500/10 flex items-center justify-center mb-6 border border-orange-500/20">
                            <Building2 className="text-orange-500 h-6 w-6" />
                        </div>
                        <h2 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Bem vindo</h2>
                        <p className="text-slate-600">O caos termina onde a organização começa.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1" htmlFor="email">
                                Email
                            </label>
                            <input
                                className="flex h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500 focus:bg-white"
                                id="email"
                                type="email"
                                placeholder="arquitetura@exemplo.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1" htmlFor="password">
                                Senha
                            </label>
                            <div className="relative">
                                <input
                                    className="flex h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500 focus:bg-white"
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <Lock className="absolute right-4 top-3.5 h-4 w-4 text-slate-400" />
                            </div>
                        </div>

                        {error && (
                            <div className="text-xs font-semibold text-red-500 bg-red-50 p-4 rounded-xl border border-red-100 flex items-center animate-in fade-in slide-in-from-top-1">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="inline-flex items-center justify-center rounded-xl text-sm font-bold bg-slate-900 text-white h-12 px-8 w-full group hover:bg-black transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:translate-y-0"
                        >
                            {isLoading ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <>
                                    <span className="mr-2">Entrar no Escritório</span>
                                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="text-center pt-2">
                        <p className="text-sm text-slate-500 font-medium tracking-tight">
                            Novo por aqui?{" "}
                            <Link to="/register" className="text-orange-500 font-bold hover:underline inline-flex items-center group">
                                <UserPlus className="h-3.5 w-3.5 mr-1 group-hover:scale-110 transition-transform" />
                                Registre seu escritório
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

