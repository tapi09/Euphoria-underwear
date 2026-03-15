import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Product, ProductVariant, CartItem } from '@/types'
import { cartAPI } from '@/lib/api'

interface CartStore {
  items: CartItem[]
  userId: number | null
  // Actions
  addItem: (product: Product, quantity: number, variant?: ProductVariant) => Promise<void>
  removeItem: (productId: number, variantSku?: string) => Promise<void>
  updateQuantity: (productId: number, quantity: number, variantSku?: string) => Promise<void>
  clearCart: () => Promise<void>

  // State helpers
  getTotal: () => number
  getItemCount: () => number
  setUserId: (userId: number | null) => Promise<void>

  // Hydration
  _hasHydrated: boolean
  setHasHydrated: (state: boolean) => void
}

const mapDtoToItem = (dto: any): CartItem => {
  const product: Product = {
    id: dto.product.id,
    name: dto.product.name,
    slug: dto.product.slug,
    price: dto.product.price,
    description: dto.product.description || '',
    category: dto.product.category || '',
    mainImage: dto.product.mainImage,
    images: dto.product.images || [],
    variants: dto.product.variants || [],
    stock: dto.product.stock || 0,
    active: dto.product.active || true,
    createdAt: dto.product.createdAt || new Date().toISOString()
  }

  let variant: ProductVariant | undefined = undefined;
  if (dto.variantSku && product.variants) {
    variant = product.variants.find((v: ProductVariant) => v.sku === dto.variantSku)
  }

  return {
    product,
    quantity: dto.quantity,
    variant
  }
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      userId: null,
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      setUserId: async (userId) => {
        const currentUserId = get().userId
        if (currentUserId === userId) return

        set({ userId })

        if (userId) {
          // Usuario logueado: sincronizar carrito local con servidor
          const localItems = get().items
          try {
            let response;
            if (localItems.length > 0) {
              const dtos = localItems.map(item => ({
                productId: item.product.id,
                quantity: item.quantity,
                variantSku: item.variant?.sku
              }))
              response = await cartAPI.mergeCart(dtos)
            } else {
              response = await cartAPI.getCart()
            }

            if (response && response.data && response.data.items) {
              const mappedItems = response.data.items.map(mapDtoToItem)
              set({ items: mappedItems })
            }
          } catch (error) {
            console.error("Error syncing cart:", error)
          }
        } else {
          // Usuario deslogueado: limpiar carrito en memoria
          set({ items: [] })
        }
      },

      addItem: async (product, quantity, variant) => {
        const { userId, items } = get()

        // Optimistic update
        const existingIndex = items.findIndex(
          item => item.product.id === product.id && item.variant?.sku === variant?.sku
        )

        let newItems = [...items]
        if (existingIndex >= 0) {
          newItems[existingIndex] = {
            ...newItems[existingIndex],
            quantity: newItems[existingIndex].quantity + quantity
          }
        } else {
          newItems.push({ product, quantity, variant })
        }
        set({ items: newItems })

        // Sincronizar con servidor si está logueado
        if (userId) {
          try {
            const response = await cartAPI.addItem(product.id, quantity, variant?.sku)
            if (response && response.data && response.data.items) {
              set({ items: response.data.items.map(mapDtoToItem) })
            }
          } catch (error) {
            console.error("Failed to add item to server cart", error)
          }
        }
      },

      removeItem: async (productId, variantSku) => {
        const { userId, items } = get()

        // Optimistic update
        const newItems = items.filter(
          item => !(item.product.id === productId && item.variant?.sku === variantSku)
        )
        set({ items: newItems })

        if (userId) {
          try {
            const response = await cartAPI.removeItem(productId, variantSku)
            if (response && response.data && response.data.items) {
              set({ items: response.data.items.map(mapDtoToItem) })
            }
          } catch (e) { console.error(e) }
        }
      },

      updateQuantity: async (productId, quantity, variantSku) => {
        const { userId, items } = get()

        const newItems = items.map(item =>
          (item.product.id === productId && item.variant?.sku === variantSku)
            ? { ...item, quantity }
            : item
        )
        set({ items: newItems })

        if (userId) {
          try {
            const response = await cartAPI.updateQuantity(productId, quantity, variantSku)
            if (response && response.data && response.data.items) {
              set({ items: response.data.items.map(mapDtoToItem) })
            }
          } catch (e) { console.error(e) }
        }
      },

      clearCart: async () => {
        const { userId } = get()
        set({ items: [], userId: null })

        if (userId) {
          try {
            await cartAPI.clearCart()
          } catch (e) { console.error(e) }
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
      // ✅ sessionStorage: el carrito de sesión se borra al cerrar el navegador.
      // El carrito real de usuarios autenticados vive en el backend.
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? sessionStorage : localStorage
      ),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)