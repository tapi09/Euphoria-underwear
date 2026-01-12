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
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await productAPI.getBySlug(slug)
        if (response.success && response.data) {
          setProduct(response.data)
          if (response.data.variants && response.data.variants.length > 0) {
            setSelectedVariant(response.data.variants[0])
          }
        }
      } catch (error) {
        toast.error('Error cargando producto')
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

  if (!product) {
    return <div className="container mx-auto px-4 py-12">Cargando...</div>
  }

  const images = [product.mainImage, ...(product.images || [])]

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <div className="relative h-96 md:h-[600px] mb-4 rounded-lg overflow-hidden">
            <Image
              src={images[selectedImage] || '/placeholder.jpg'}
              alt={product.name}
              fill
              className="object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`relative h-20 rounded-lg overflow-hidden border-2 ${
                  selectedImage === idx ? 'border-primary-600' : 'border-gray-200'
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
                    className={`p-3 border-2 rounded-lg transition-colors ${
                      selectedVariant?.sku === variant.sku
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${variant.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="font-semibold">{variant.size}</div>
                    <div className="text-sm text-gray-600">{variant.color}</div>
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
            className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {product.stock === 0 ? 'Sin Stock' : 'Agregar al Carrito'}
          </button>

          {/* Product Details */}
          <div className="mt-8 border-t pt-8">
            <h3 className="font-semibold mb-4">Detalles del Producto</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• Categoría: {product.category}</li>
              <li>• Stock disponible: {product.stock} unidades</li>
              <li>• SKU: {selectedVariant?.sku || 'N/A'}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}