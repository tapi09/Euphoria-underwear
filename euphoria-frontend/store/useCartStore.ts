import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product, ProductVariant, CartItem } from '@/types'

interface CartStore {
  items: CartItem[]
  addItem: (product: Product, quantity: number, variant?: ProductVariant) => void
  removeItem: (productId: number, variantSku?: string) => void
  updateQuantity: (productId: number, quantity: number, variantSku?: string) => void
  clearCart: () => void
  getTotal: () => number
  getItemCount: () => number
  // ✅ Nuevo: flag de hidratación
  _hasHydrated: boolean
  setHasHydrated: (state: boolean) => void
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      _hasHydrated: false,

      setHasHydrated: (state) => {
        set({
          _hasHydrated: state
        })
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

      clearCart: () => set({ items: [] }),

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
      // ✅ Callback cuando se hidrata desde localStorage
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)