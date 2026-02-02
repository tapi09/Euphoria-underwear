'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { toast } from 'react-hot-toast'
import { useCartStore } from '@/store/useCartStore'
import { productAPI } from '@/lib/api'
import type { Product, ProductVariant } from '@/types'

export default function ProductDetailClient({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null)
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        console.log('🔍 ProductDetailClient: Buscando producto con slug:', slug)

        if (!slug || slug === 'undefined') {
          console.error('❌ Slug inválido:', slug)
          setError('Slug de producto inválido')
          toast.error('Error: Producto no especificado')
          setLoading(false)
          return
        }

        setLoading(true)
        setError(null)

        const response = await productAPI.getBySlug(slug)
        console.log('📥 Response de API:', response)

        if (response.success && response.data) {
          console.log('✅ Producto encontrado:', response.data.name)
          setProduct(response.data)

          if (response.data.variants && response.data.variants.length > 0) {
            setSelectedVariant(response.data.variants[0])
          }
        } else {
          console.error('❌ Response sin data:', response)
          setError('Producto no encontrado')
          toast.error('Producto no encontrado')
        }
      } catch (error: any) {
        console.error('❌ Error completo:', error)
        console.error('❌ Error response:', error.response)
        console.error('❌ Error data:', error.response?.data)

        const errorMsg = error.response?.data?.error
          || error.response?.data?.message
          || error.message
          || 'Error cargando producto'

        setError(errorMsg)
        toast.error(errorMsg)
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [slug])

  const handleAddToCart = () => {
    if (!product) return

    if (product.variants && product.variants.length > 0 && !selectedVariant) {
      toast.error('Por favor seleccioná una variante')
      return
    }

    addItem(product, quantity, selectedVariant || undefined)
    toast.success('Producto agregado al carrito')
  }

  // Loading state
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-gray-600">Cargando producto...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8">
            <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error al cargar producto</h2>
            <p className="text-gray-600 mb-6">{error || 'Producto no encontrado'}</p>
            <div className="space-y-2 mb-6 text-left bg-white rounded p-4 text-sm">
              <p className="text-gray-700"><strong>Slug buscado:</strong> {slug}</p>
              <p className="text-gray-500">Verificá que la URL sea correcta</p>
            </div>
            <a
              href="/productos"
              className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold"
            >
              Ver todos los productos
            </a>
          </div>
        </div>
      </div>
    )
  }

  const images = [product.mainImage, ...(product.images || [])]

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <div className="relative h-96 md:h-[600px] mb-4 rounded-lg overflow-hidden bg-gray-100">
            <Image
              src={images[selectedImage] || '/placeholder.jpg'}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`relative h-20 rounded-lg overflow-hidden border-2 ${selectedImage === idx ? 'border-primary-600' : 'border-gray-200'
                  }`}
              >
                <Image src={img} alt={`${product.name} ${idx + 1}`} fill className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
          <p className="text-3xl text-primary-600 font-bold mb-6">
            ${product.price.toLocaleString('es-AR')}
          </p>

          <p className="text-gray-700 mb-8">{product.description}</p>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Talle / Color</h3>
              <div className="grid grid-cols-3 gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.sku}
                    onClick={() => setSelectedVariant(variant)}
                    disabled={variant.stock === 0}
                    className={`p-3 border-2 rounded-lg transition-colors ${selectedVariant?.sku === variant.sku
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                      } ${variant.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="font-semibold">{variant.size}</div>
                    <div className="text-sm text-gray-600">{variant.color}</div>
                    {variant.stock === 0 && (
                      <div className="text-xs text-red-600 mt-1">Sin stock</div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-6">
            <h3 className="font-semibold mb-3">Cantidad</h3>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 border rounded-lg hover:bg-gray-100"
              >
                -
              </button>
              <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 border rounded-lg hover:bg-gray-100"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-6"
          >
            {product.stock === 0 ? 'Sin Stock' : 'Agregar al Carrito'}
          </button>

          {/* Product Details */}
          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">Detalles del Producto</h3>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
                <span>Categoría: {product.category}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
                <span>Stock disponible: {product.stock} unidades</span>
              </li>
              {selectedVariant && (
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
                  <span>SKU: {selectedVariant.sku}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}