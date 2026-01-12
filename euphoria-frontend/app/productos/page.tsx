'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import ProductGrid from '@/components/ProductGrid'
import { categoryAPI } from '@/lib/api'
import type { Category } from '@/types'

function ProductsContent() {
  const searchParams = useSearchParams()
  const [categories, setCategories] = useState<Category[]>([])
  const category = searchParams.get('category')

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryAPI.getAll()
        if (response.success && response.data) {
          setCategories(response.data)
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
      }
    }

    fetchCategories()
  }, [])

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">
        {category ? `Categoría: ${category}` : 'Todos los Productos'}
      </h1>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap gap-4">
        <a
          href="/productos"
          className={`px-4 py-2 rounded-lg ${!category
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
        >
          Todos
        </a>

        {categories.map((cat) => (
          <a
            key={cat.id}
            href={`/productos?category=${cat.slug}`}
            className={`px-4 py-2 rounded-lg ${category === cat.slug
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
          >
            {cat.name}
          </a>
        ))}
      </div>

      <ProductGrid category={category || undefined} />
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <ProductsContent />
    </Suspense>
  )
}