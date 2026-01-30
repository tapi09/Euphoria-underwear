import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'

interface AuthStore {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
  isAuthenticated: () => boolean
  isAdmin: () => boolean
  _hasHydrated: boolean
  setHasHydrated: (state: boolean) => void
  isReady: () => boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      _hasHydrated: false,

      setHasHydrated: (state) => {
        set({
          _hasHydrated: state
        })
      },

      setAuth: (user, token) => {
        set({ user, token })
        // ✅ Solo actualizar localStorage en el cliente
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', token)
        }
      },

      logout: () => {
        set({ user: null, token: null })
        // ✅ Solo actualizar localStorage en el cliente
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token')
        }
      },

      isAuthenticated: () => {
        const { token } = get()
        return !!token
      },

      isAdmin: () => {
        const { user, _hasHydrated } = get()
        if (!_hasHydrated) return false
        return user?.role === 'ADMIN'
      },

      isReady: () => {
        return get()._hasHydrated
      },
    }),
    {
      name: 'auth-storage',
      // ✅ Callback cuando se hidrata desde localStorage
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)