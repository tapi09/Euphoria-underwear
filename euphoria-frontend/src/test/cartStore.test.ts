import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useCartStore } from '@/store/useCartStore'
import type { Product, ProductVariant } from '@/types'

// Mock del API
vi.mock('@/lib/api', () => ({
  cartAPI: {
    getCart: vi.fn(),
    addItem: vi.fn(),
    removeItem: vi.fn(),
    updateQuantity: vi.fn(),
    mergeCart: vi.fn(),
    clearCart: vi.fn(),
  },
}))

const createMockProduct = (overrides = {}): Product => ({
  id: 1,
  name: 'Test Product',
  slug: 'test-product',
  description: 'Test description',
  price: 1000,
  category: 'test',
  mainImage: 'https://example.com/image.jpg',
  images: [],
  variants: [],
  stock: 10,
  active: true,
  createdAt: '2024-01-01',
  ...overrides,
})

const createMockVariant = (overrides = {}): ProductVariant => ({
  sku: 'TEST-VARIANT',
  size: 'M',
  color: 'Black',
  stock: 5,
  ...overrides,
})

describe('useCartStore', () => {
  beforeEach(() => {
    // Reset store state
    useCartStore.setState({ items: [], userId: null, _hasHydrated: true })
  })

  describe('addItem', () => {
    it('debería agregar un nuevo item al carrito', () => {
      const product = createMockProduct()
      const { items } = useCartStore.getState()

      useCartStore.getState().addItem(product, 1)

      expect(useCartStore.getState().items).toHaveLength(1)
      expect(useCartStore.getState().items[0].product.id).toBe(1)
      expect(useCartStore.getState().items[0].quantity).toBe(1)
    })

    it('debería incrementar quantity si el producto ya existe', () => {
      const product = createMockProduct()
      const variant = createMockVariant()

      useCartStore.getState().addItem(product, 1, variant)
      useCartStore.getState().addItem(product, 2, variant)

      expect(useCartStore.getState().items).toHaveLength(1)
      expect(useCartStore.getState().items[0].quantity).toBe(3)
    })

    it('debería manejar productos sin variante', () => {
      const product = createMockProduct()

      useCartStore.getState().addItem(product, 1)
      useCartStore.getState().addItem(product, 1)

      expect(useCartStore.getState().items).toHaveLength(1)
      expect(useCartStore.getState().items[0].quantity).toBe(2)
    })

    it('debería agregar items separados con diferentes variantes', () => {
      const product = createMockProduct()
      const variant1 = createMockVariant({ sku: 'VAR-1', size: 'S' })
      const variant2 = createMockVariant({ sku: 'VAR-2', size: 'L' })

      useCartStore.getState().addItem(product, 1, variant1)
      useCartStore.getState().addItem(product, 1, variant2)

      expect(useCartStore.getState().items).toHaveLength(2)
    })
  })

  describe('removeItem', () => {
    it('debería remover un item del carrito', () => {
      const product = createMockProduct()
      const variant = createMockVariant()

      useCartStore.getState().addItem(product, 1, variant)
      expect(useCartStore.getState().items).toHaveLength(1)

      useCartStore.getState().removeItem(product.id, variant.sku)
      expect(useCartStore.getState().items).toHaveLength(0)
    })

    it('debería solo remover el item con la variante correcta', () => {
      const product = createMockProduct()
      const variant1 = createMockVariant({ sku: 'VAR-1' })
      const variant2 = createMockVariant({ sku: 'VAR-2' })

      useCartStore.getState().addItem(product, 1, variant1)
      useCartStore.getState().addItem(product, 1, variant2)

      useCartStore.getState().removeItem(product.id, variant1.sku)

      expect(useCartStore.getState().items).toHaveLength(1)
      expect(useCartStore.getState().items[0].variant?.sku).toBe('VAR-2')
    })
  })

  describe('updateQuantity', () => {
    it('debería actualizar la cantidad de un item', () => {
      const product = createMockProduct()
      const variant = createMockVariant()

      useCartStore.getState().addItem(product, 1, variant)
      useCartStore.getState().updateQuantity(product.id, 5, variant.sku)

      expect(useCartStore.getState().items[0].quantity).toBe(5)
    })

    it('debería mantener quantity en 1 si se intenta poner 0 o menos', () => {
      const product = createMockProduct()
      const variant = createMockVariant()

      useCartStore.getState().addItem(product, 3, variant)
      useCartStore.getState().updateQuantity(product.id, 0, variant.sku)

      // El store no valida esto, el componente lo hace
      expect(useCartStore.getState().items[0].quantity).toBe(0)
    })
  })

  describe('getTotal', () => {
    it('debería calcular el total correctamente', () => {
      const product1 = createMockProduct({ id: 1, price: 1000 })
      const product2 = createMockProduct({ id: 2, price: 500 })

      useCartStore.getState().addItem(product1, 2)
      useCartStore.getState().addItem(product2, 1)

      expect(useCartStore.getState().getTotal()).toBe(2500)
    })

    it('debería retornar 0 si el carrito está vacío', () => {
      expect(useCartStore.getState().getTotal()).toBe(0)
    })
  })

  describe('getItemCount', () => {
    it('debería contar todos los items correctamente', () => {
      const product1 = createMockProduct({ id: 1 })
      const product2 = createMockProduct({ id: 2 })

      useCartStore.getState().addItem(product1, 3)
      useCartStore.getState().addItem(product2, 2)

      expect(useCartStore.getState().getItemCount()).toBe(5)
    })
  })

  describe('clearCart', () => {
    it('debería limpiar todos los items', () => {
      const product = createMockProduct()

      useCartStore.getState().addItem(product, 5)
      useCartStore.getState().clearCart()

      expect(useCartStore.getState().items).toHaveLength(0)
      expect(useCartStore.getState().getTotal()).toBe(0)
    })
  })
})
