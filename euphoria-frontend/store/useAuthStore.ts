import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { useCartStore } from './useCartStore'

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
        // ✅ Actualizar el userId en el cart store
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', token)
          localStorage.setItem('userRole', user.role)
          // Notificar al cart store del login
          useCartStore.getState().setUserId(user.id)
        }
      },

      logout: () => {
        // ✅ CRÍTICO: Limpiar el carrito ANTES de limpiar el auth
        // Esto asegura que el carrito se asocie correctamente con el usuario que cerró sesión
        useCartStore.getState().clearCart()
        useCartStore.getState().setUserId(null)

        set({ user: null, token: null })
        // ✅ Solo actualizar localStorage en el cliente
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token')
          localStorage.removeItem('userRole')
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
        // Después de hidratar el auth, actualizar el cart con el userId
        if (state?.user?.id) {
          // Usar setTimeout para asegurar que el cart store ya está hidratado
          setTimeout(() => {
            useCartStore.getState().setUserId(state.user!.id)
          }, 100)
        }
      },
    }
  )
)