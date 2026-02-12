
import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { useAuthStore } from "@/stores/auth-store"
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
    FileText,
    Upload,
    Download,
    Trash2,
    Loader2,
    Paperclip
} from "lucide-react"

type Document = Database['public']['Tables']['project_documents']['Row']
type Phase = Database['public']['Tables']['project_phases']['Row']

export function ProjectDocuments({
    projectId,
    phases,
    initialDocuments,
    onUpdate
}: {
    projectId: string,
    phases: Phase[],
    initialDocuments: Document[],
    onUpdate: () => void
}) {
    const [uploading, setUploading] = useState(false)
    const { profile } = useAuthStore()

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !profile?.organization_id) return

        setUploading(true)
        try {
            const fileExt = file.name.split('.').pop()
            const fileName = `${Math.random()}.${fileExt}`
            const filePath = `${profile.id}/${fileName}`

            // 1. Upload to Storage
            const { error: uploadError } = await supabase.storage
                .from('project-documents')
                .upload(filePath, file)

            if (uploadError) throw uploadError

            // 2. Save metadata to Database
            const { error: dbError } = await supabase
                .from('project_documents')
                .insert({
                    project_id: projectId,
                    organization_id: profile.organization_id,
                    name: file.name,
                    file_path: filePath,
                    file_type: file.type,
                    file_size: file.size
                })

            if (dbError) throw dbError

            onUpdate()
            alert("Arquivo enviado com sucesso!")
        } catch (err: any) {
            alert("Erro no upload: " + err.message)
        } finally {
            setUploading(false)
        }
    }

    const handleDelete = async (doc: Document) => {
        if (!confirm("Tem certeza que deseja excluir este documento?")) return

        try {
            // Delete from storage
            await supabase.storage.from('project-documents').remove([doc.file_path])

            // Delete from database
            const { error } = await supabase
                .from('project_documents')
                .delete()
                .eq('id', doc.id)

            if (error) throw error
            onUpdate()
        } catch (err: any) {
            alert("Erro ao excluir: " + err.message)
        }
    }

    const formatSize = (bytes: number | null) => {
        if (!bytes) return '0 B'
        const k = 1024
        const sizes = ['B', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
    }

    return (
        <div className="space-y-6">
            <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between bg-white border-b border-slate-100 px-6 py-4">
                    <div>
                        <CardTitle className="text-lg">Documentos do Projeto</CardTitle>
                        <CardDescription>Gerencie plantas, orçamentos e referências aqui.</CardDescription>
                    </div>
                    <div>
                        <input
                            type="file"
                            id="file-upload"
                            className="hidden"
                            onChange={handleFileUpload}
                            disabled={uploading}
                        />
                        <Button
                            asChild
                            variant="default"
                            className="bg-slate-900 h-9"
                            disabled={uploading}
                        >
                            <label htmlFor="file-upload" className="cursor-pointer">
                                {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                                Upload Arquivo
                            </label>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow>
                                <TableHead className="pl-6">Arquivo</TableHead>
                                <TableHead>Fase Vinculada</TableHead>
                                <TableHead>Tamanho</TableHead>
                                <TableHead>Data</TableHead>
                                <TableHead className="text-right pr-6">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {initialDocuments.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <Paperclip className="h-8 w-8 text-slate-300" />
                                            <span>Nenhum documento anexado.</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                initialDocuments.map((doc) => (
                                    <TableRow key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                                                    <FileText className="h-5 w-5" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium text-slate-900">{doc.name}</span>
                                                    <span className="text-[10px] text-slate-400 font-mono uppercase">{doc.file_type?.split('/')[1] || 'DOC'}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="font-normal text-[10px] bg-white">
                                                {phases.find(p => p.id === doc.phase_id)?.name || 'Geral'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-500">
                                            {formatSize(doc.file_size)}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-500">
                                            {new Date(doc.created_at).toLocaleDateString('pt-BR')}
                                        </TableCell>
                                        <TableCell className="text-right pr-6">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-slate-400 hover:text-slate-900"
                                                    onClick={async () => {
                                                        const { data } = await supabase.storage
                                                            .from('project-documents')
                                                            .getPublicUrl(doc.file_path)
                                                        window.open(data.publicUrl, '_blank')
                                                    }}
                                                >
                                                    <Download className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-slate-400 hover:text-red-600"
                                                    onClick={() => handleDelete(doc)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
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
