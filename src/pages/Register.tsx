
import { useState } from "react"

import { Building2, CheckCircle2, Loader2, UserPlus, Lock } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { Link, useNavigate } from "react-router-dom"

export default function Register() {
    const navigate = useNavigate()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    const [formData, setFormData] = useState({
        firmName: "",
        fullName: "",
        email: "",
        password: ""
    })

    async function handleRegister(e: React.FormEvent) {
        e.preventDefault()
        setIsLoading(true)
        setError("")

        try {
            const { data, error: signUpError } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: {
                    data: {
                        firm_name: formData.firmName,
                        full_name: formData.fullName
                    },
                    emailRedirectTo: `${window.location.origin}/dashboard`
                }
            })

            if (signUpError) throw signUpError

            if (data.session) {
                navigate("/dashboard")
            } else {
                // If email confirmation is required
                alert("Cadastro realizado! Verifique seu email para confirmar a conta.")
                navigate("/login")
            }
        } catch (err: any) {
            setError(err.message || "Erro ao realizar cadastro")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen w-full bg-background font-sans text-foreground">
            {/* LEFT COLUMN - Brand/Visual */}
            <div className="hidden lg:flex w-1/2 bg-slate-950 relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>

                <div className="relative z-10 max-w-lg text-white space-y-10">
                    <div className="h-14 w-14 rounded-xl bg-orange-500/10 backdrop-blur-md flex items-center justify-center mb-8 border border-orange-500/20 shadow-2xl">
                        <Building2 className="text-orange-500 h-7 w-7" />
                    </div>

                    <h1 className="font-heading text-5xl leading-tight font-bold tracking-tight">
                        Eleve o nível do seu <br />
                        <span className="text-orange-500">Escritório.</span>
                    </h1>

                    <p className="text-xl text-slate-400 leading-relaxed font-light">
                        Junte-se a centenas de arquitetos que escolheram deixar o amadorismo para trás.
                    </p>

                    <div className="space-y-6 pt-6">
                        {[
                            'Implementação em 5 minutos',
                            'Gestão financeira simplificada',
                            'Acesso ilimitado para equipe'
                        ].map((item) => (
                            <div key={item} className="flex items-center gap-4 group">
                                <div className="h-6 w-6 rounded-full bg-orange-500/20 flex items-center justify-center border border-orange-500/30 group-hover:scale-110 transition-transform">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-orange-500" />
                                </div>
                                <span className="font-medium text-slate-300">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN - Form */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-24 bg-white">
                <div className="w-full max-w-md space-y-10">
                    <div className="space-y-2 text-center lg:text-left">
                        <h2 className="text-3xl font-heading font-bold tracking-tight text-slate-900">Criar sua conta</h2>
                        <p className="text-slate-500">Comece seu teste gratuito hoje mesmo.</p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1" htmlFor="firmName">
                                Nome do Escritório
                            </label>
                            <input
                                className="flex h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500 focus:bg-white"
                                id="firmName"
                                placeholder="Escritório de Arquitetura"
                                value={formData.firmName}
                                onChange={(e) => setFormData({ ...formData, firmName: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1" htmlFor="fullName">
                                Seu Nome Completo
                            </label>
                            <input
                                className="flex h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500 focus:bg-white"
                                id="fullName"
                                placeholder="Ex: Marcello Pelicano"
                                value={formData.fullName}
                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1" htmlFor="email">
                                Email Corporativo
                            </label>
                            <input
                                className="flex h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2 text-sm transition-all focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500 focus:bg-white"
                                id="email"
                                type="email"
                                placeholder="contato@empresa.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                />
                                <Lock className="absolute right-4 top-3.5 h-4 w-4 text-slate-400" />
                            </div>
                        </div>

                        {error && (
                            <div className="text-xs font-medium text-red-500 bg-red-50 p-4 rounded-xl border border-red-100 animate-in fade-in slide-in-from-top-2">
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
                                    <span className="mr-2">Criar Escritório</span>
                                    <UserPlus className="h-4 w-4 group-hover:rotate-12 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="pt-4 text-center">
                        <p className="text-sm text-slate-500">
                            Já tem uma conta?{" "}
                            <Link to="/login" className="text-slate-900 font-bold hover:underline">
                                Faça login
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
