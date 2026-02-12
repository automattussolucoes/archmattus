
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import type { Database } from '@/types/database'

type Project = Database['public']['Tables']['projects']['Row']
type Phase = Database['public']['Tables']['project_phases']['Row']
type Transaction = Database['public']['Tables']['financial_transactions']['Row']
type Document = Database['public']['Tables']['project_documents']['Row']

export function useProjectDetail(projectId: string | undefined) {
    const [project, setProject] = useState<Project | null>(null)
    const [phases, setPhases] = useState<Phase[]>([])
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [documents, setDocuments] = useState<Document[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const { profile } = useAuthStore()

    const fetchData = async () => {
        if (!projectId || !profile?.organization_id) {
            setLoading(false)
            return
        }

        try {
            setLoading(true)

            // Fetch Project
            const { data: projectData, error: projectError } = await supabase
                .from('projects')
                .select('*')
                .eq('id', projectId)
                .single()

            if (projectError) throw projectError
            setProject(projectData)

            // Fetch Phases
            const { data: phasesData, error: phasesError } = await supabase
                .from('project_phases')
                .select('*')
                .eq('project_id', projectId)
                .order('order_index', { ascending: true })

            if (phasesError) throw phasesError
            setPhases(phasesData || [])

            // Fetch Transactions
            const { data: transData, error: transError } = await supabase
                .from('financial_transactions')
                .select('*')
                .eq('project_id', projectId)
                .order('due_date', { ascending: false })

            if (transError) throw transError
            setTransactions(transData || [])

            // Fetch Documents
            const { data: docsData, error: docsError } = await supabase
                .from('project_documents')
                .select('*')
                .eq('project_id', projectId)
                .order('created_at', { ascending: false })

            if (docsError) throw docsError
            setDocuments(docsData || [])

        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [projectId, profile?.organization_id])

    return { project, phases, transactions, documents, loading, error, refetch: fetchData }
}
