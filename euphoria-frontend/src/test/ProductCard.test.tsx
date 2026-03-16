import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ProductCard from '@/components/ProductCard'
import type { Product } from '@/types'

// Mock de Next.js Link
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

// Mock del cart store
const mockAddItem = vi.fn()
vi.mock('@/store/useCartStore', () => ({
  useCartStore: vi.fn(() => ({
    addItem: mockAddItem,
  })),
}))

// Mock de Image de Next.js
vi.mock('next/image', () => ({
  default: (props: any) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={props.alt} />
  },
}))

const createMockProduct = (overrides = {}): Product => ({
  id: 1,
  name: 'Test Product',
  slug: 'test-product',
  description: 'This is a test product description',
  price: 2500,
  category: 'underwear',
  mainImage: 'https://example.com/product.jpg',
  images: [],
  variants: [],
  stock: 10,
  active: true,
  createdAt: '2024-01-01',
  ...overrides,
})

describe('ProductCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('debería renderizar el nombre del producto', () => {
    const product = createMockProduct()
    render(<ProductCard product={product} />)

    expect(screen.getByText('Test Product')).toBeInTheDocument()
  })

  it('debería renderizar el precio correctamente', () => {
    const product = createMockProduct({ price: 2500 })
    render(<ProductCard product={product} />)

    expect(screen.getByText('$2,500')).toBeInTheDocument()
  })

  it('debería renderizar "En stock" cuando hay stock', () => {
    const product = createMockProduct({ stock: 10 })
    render(<ProductCard product={product} />)

    expect(screen.getByText('En stock')).toBeInTheDocument()
  })

  it('debería renderizar "Sin stock" cuando no hay stock', () => {
    const product = createMockProduct({ stock: 0 })
    render(<ProductCard product={product} />)

    expect(screen.getByText('Sin stock')).toBeInTheDocument()
  })

  it('debería mostrar el botón de agregar al carrito cuando hay stock', () => {
    const product = createMockProduct({ stock: 5 })
    render(<ProductCard product={product} />)

    expect(screen.getByText('Agregar al Carrito')).toBeInTheDocument()
  })

  it('NO debería mostrar el botón de agregar al carrito cuando no hay stock', () => {
    const product = createMockProduct({ stock: 0 })
    render(<ProductCard product={product} />)

    expect(screen.queryByText('Agregar al Carrito')).not.toBeInTheDocument()
  })

  it('debería llamar addItem al hacer click en agregar', async () => {
    const product = createMockProduct({ stock: 5, variants: [] })
    mockAddItem.mockResolvedValue(undefined)

    render(<ProductCard product={product} />)

    const button = screen.getByText('Agregar al Carrito')
    fireEvent.click(button)

    await waitFor(() => {
      expect(mockAddItem).toHaveBeenCalledWith(product, 1, undefined)
    })
  })

  it('debería deshabilitar el botón mientras se está agregando', () => {
    const product = createMockProduct({ stock: 5 })
    mockAddItem.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))

    render(<ProductCard product={product} />)

    const button = screen.getByText('Agregando...')
    expect(button).toBeDisabled()
  })

  it('debería renderizar la descripción truncada', () => {
    const product = createMockProduct({
      description: 'Esta es una descripción muy larga que debería ser truncada en el componente'
    })
    render(<ProductCard product={product} />)

    expect(screen.getByText(/Esta es una descripción muy larga/)).toBeInTheDocument()
  })

  it('debería tener un enlace al detalle del producto', () => {
    const product = createMockProduct({ slug: 'mi-producto-slug' })
    render(<ProductCard product={product} />)

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/productos/mi-producto-slug')
  })

  it('debería renderizar correctamente con variantes (sin botón de agregar)', () => {
    const product = createMockProduct({
      stock: 5,
      variants: [{ sku: 'VAR-1', size: 'M', color: 'Black', stock: 5 }]
    })
    render(<ProductCard product={product} />)

    // No debería tener el botón de agregar porque tiene variantes
    expect(screen.queryByText('Agregar al Carrito')).not.toBeInTheDocument()
  })
})
