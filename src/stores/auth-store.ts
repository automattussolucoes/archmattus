import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { Session, User } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']

interface AuthState {
    session: Session | null
    user: User | null
    profile: Profile | null
    loading: boolean
    initialized: boolean
    initialize: () => Promise<void>
    signOut: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
    session: null,
    user: null,
    profile: null,
    loading: true,
    initialized: false,

    initialize: async () => {
        if (useAuthStore.getState().initialized) return

        try {
            const { data: { session } } = await supabase.auth.getSession()

            if (session) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single()

                set({ session, user: session.user, profile, loading: false, initialized: true })
            } else {
                set({ session: null, user: null, profile: null, loading: false, initialized: true })
            }

            supabase.auth.onAuthStateChange(async (_event, session) => {
                if (session) {
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', session.user.id)
                        .single()
                    set({ session, user: session.user, profile, loading: false })
                } else {
                    set({ session: null, user: null, profile: null, loading: false })
                }
            })
        } catch (error) {
            console.error('Error initializing auth:', error)
            set({ loading: false, initialized: true })
        }
    },

    signOut: async () => {
        await supabase.auth.signOut()
        set({ session: null, user: null, profile: null, initialized: false })
    }
}))
