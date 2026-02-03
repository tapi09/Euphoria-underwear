import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Product, ProductVariant, CartItem } from '@/types'

interface CartStore {
  items: CartItem[]
  userId: number | null
  addItem: (product: Product, quantity: number, variant?: ProductVariant) => void
  removeItem: (productId: number, variantSku?: string) => void
  updateQuantity: (productId: number, quantity: number, variantSku?: string) => void
  clearCart: () => void
  getTotal: () => number
  getItemCount: () => number
  setUserId: (userId: number | null) => void
  // Flag de hidratación
  _hasHydrated: boolean
  setHasHydrated: (state: boolean) => void
}

// Función para obtener la key de storage basada en el usuario
const getStorageKey = (userId: number | null): string => {
  return userId ? `cart-storage-user-${userId}` : 'cart-storage-guest'
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      userId: null,
      _hasHydrated: false,

      setHasHydrated: (state) => {
        set({
          _hasHydrated: state
        })
      },

      setUserId: (userId) => {
        const currentUserId = get().userId

        // Si el userId cambió, necesitamos manejar la transición
        if (currentUserId !== userId) {
          if (userId === null) {
            // Usuario cerró sesión - limpiar el carrito
            set({ items: [], userId: null })
            // Limpiar el storage del usuario anterior
            if (typeof window !== 'undefined' && currentUserId) {
              localStorage.removeItem(getStorageKey(currentUserId))
            }
          } else {
            // Usuario inició sesión
            // Intentar cargar el carrito del usuario desde localStorage
            if (typeof window !== 'undefined') {
              const userCartKey = getStorageKey(userId)
              const storedCart = localStorage.getItem(userCartKey)

              if (storedCart) {
                try {
                  const parsed = JSON.parse(storedCart)
                  set({ items: parsed.state?.items || [], userId })
                } catch (e) {
                  set({ items: [], userId })
                }
              } else {
                // El usuario no tiene carrito guardado, mantener el carrito actual (guest)
                // y asociarlo al nuevo usuario
                set({ userId })
              }

              // Limpiar carrito de invitado
              localStorage.removeItem('cart-storage-guest')
            } else {
              set({ userId })
            }
          }
        }
      },

      addItem: (product, quantity, variant) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) =>
              item.product.id === product.id &&
              item.variant?.sku === variant?.sku
          )

          if (existingIndex >= 0) {
            const newItems = [...state.items]
            newItems[existingIndex].quantity += quantity
            return { items: newItems }
          }

          return {
            items: [...state.items, { product, quantity, variant }],
          }
        })
      },

      removeItem: (productId, variantSku) => {
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(item.product.id === productId && item.variant?.sku === variantSku)
          ),
        }))
      },

      updateQuantity: (productId, quantity, variantSku) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId && item.variant?.sku === variantSku
              ? { ...item, quantity }
              : item
          ),
        }))
      },

      clearCart: () => {
        const userId = get().userId
        set({ items: [] })
        // También limpiar del localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem(getStorageKey(userId))
        }
      },

      getTotal: () => {
        const { items } = get()
        return items.reduce((total, item) => total + item.product.price * item.quantity, 0)
      },

      getItemCount: () => {
        const { items } = get()
        return items.reduce((count, item) => count + item.quantity, 0)
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => {
        // Storage personalizado que usa la key basada en el usuario
        return {
          getItem: (name) => {
            if (typeof window === 'undefined') return null
            // Intentar obtener el carrito del usuario actual o guest
            const authStorage = localStorage.getItem('auth-storage')
            let userId: number | null = null
            if (authStorage) {
              try {
                const parsed = JSON.parse(authStorage)
                userId = parsed.state?.user?.id || null
              } catch (e) { }
            }
            const key = getStorageKey(userId)
            return localStorage.getItem(key)
          },
          setItem: (name, value) => {
            if (typeof window === 'undefined') return
            // Guardar con la key basada en el usuario
            const authStorage = localStorage.getItem('auth-storage')
            let userId: number | null = null
            if (authStorage) {
              try {
                const parsed = JSON.parse(authStorage)
                userId = parsed.state?.user?.id || null
              } catch (e) { }
            }
            const key = getStorageKey(userId)
            localStorage.setItem(key, value)
          },
          removeItem: (name) => {
            if (typeof window === 'undefined') return
            // Remover ambas versiones por si acaso
            localStorage.removeItem('cart-storage-guest')
            const authStorage = localStorage.getItem('auth-storage')
            if (authStorage) {
              try {
                const parsed = JSON.parse(authStorage)
                const userId = parsed.state?.user?.id
                if (userId) {
                  localStorage.removeItem(getStorageKey(userId))
                }
              } catch (e) { }
            }
          }
        }
      }),
      // Callback cuando se hidrata desde localStorage
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)