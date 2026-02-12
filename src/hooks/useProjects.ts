import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import type { Database } from '@/types/database'

type Project = Database['public']['Tables']['projects']['Row']

export function useProjects() {
    const [projects, setProjects] = useState<Project[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const { profile } = useAuthStore()

    const fetchProjects = async () => {
        if (!profile?.organization_id) {
            setLoading(false)
            return
        }

        try {
            const { data, error } = await supabase
                .from('projects')
                .select('*')
                .eq('organization_id', profile.organization_id)
                .order('created_at', { ascending: false })

            if (error) throw error
            setProjects(data || [])
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProjects()
    }, [profile?.organization_id])

    return { projects, loading, error, refetch: fetchProjects }
}
