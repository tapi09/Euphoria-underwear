'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { productAPI } from '@/lib/api'
import type { Product } from '@/types'

// ─────────────────────────────────────────────
// ProductCarousel — Bug 5 fix
// Carousel responsive y visual sin dependencias externas.
// Auto-rotación, flechas prev/next y puntos de navegación.
// ─────────────────────────────────────────────

export default function ProductCarousel() {
  const [products, setProducts] = useState<Product[]>([])
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [loading, setLoading] = useState(true)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Carga los primeros 8 productos activos
  useEffect(() => {
    productAPI.getAll({ size: 8, page: 0 })
      .then((res) => {
        if (res.success && res.data?.content) {
          setProducts(res.data.content.slice(0, 8))
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const goTo = useCallback((index: number) => {
    setCurrent((index + products.length) % products.length)
  }, [products.length])

  const next = useCallback(() => goTo(current + 1), [current, goTo])
  const prev = useCallback(() => goTo(current - 1), [current, goTo])

  // Auto-rotación cada 4s mientras no está pausado
  useEffect(() => {
    if (products.length <= 1 || isPaused) return
    intervalRef.current = setInterval(next, 4000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [products.length, isPaused, next])

  if (loading) {
    return (
      <div className="w-full h-96 bg-gray-100 animate-pulse rounded-2xl flex items-center justify-center">
        <span className="text-gray-400 text-lg">Cargando productos...</span>
      </div>
    )
  }

  if (products.length === 0) return null

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl shadow-xl"
      style={{ background: 'linear-gradient(135deg, #fdf2f8 0%, #f3e8ff 100%)' }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Carousel de productos"
    >
      {/* ── Slides ── */}
      <div
        className="flex transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="min-w-full flex flex-col md:flex-row items-center gap-8 p-8 md:p-16"
          >
            {/* Imagen */}
            <div className="relative w-full md:w-2/5 aspect-square rounded-xl overflow-hidden shadow-lg flex-shrink-0">
              {product.mainImage ? (
                <Image
                  src={product.mainImage}
                  alt={product.name}
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 40vw"
                />
              ) : (
                <div className="w-full h-full bg-pink-100 flex items-center justify-center">
                  <svg className="w-24 h-24 text-pink-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-col gap-4 text-center md:text-left md:w-3/5">
              {product.category && (
                <span className="text-xs font-semibold uppercase tracking-widest text-pink-500">
                  {product.category}
                </span>
              )}
              <h3 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                {product.name}
              </h3>
              {product.description && (
                <p className="text-gray-600 text-base leading-relaxed line-clamp-3">
                  {product.description}
                </p>
              )}
              <div className="flex items-center gap-4 justify-center md:justify-start">
                <span className="text-3xl font-bold text-pink-600">
                  ${product.price.toLocaleString('es-AR')}
                </span>
                {product.stock > 0 && product.stock <= 5 && (
                  <span className="text-sm text-orange-500 font-medium">
                    ¡Últimas {product.stock} unidades!
                  </span>
                )}
              </div>
              <div className="flex gap-3 justify-center md:justify-start">
                <Link
                  href={`/productos/${product.slug}`}
                  className="inline-block px-8 py-3 bg-pink-600 text-white font-semibold rounded-full hover:bg-pink-700 transition-colors shadow-md hover:shadow-lg"
                >
                  Ver producto
                </Link>
                <Link
                  href="/productos"
                  className="inline-block px-8 py-3 border-2 border-pink-600 text-pink-600 font-semibold rounded-full hover:bg-pink-50 transition-colors"
                >
                  Ver todos
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Flecha prev ── */}
      <button
        onClick={prev}
        aria-label="Producto anterior"
        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/80 hover:bg-white rounded-full shadow-md flex items-center justify-center transition-all hover:scale-110"
      >
        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* ── Flecha next ── */}
      <button
        onClick={next}
        aria-label="Producto siguiente"
        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/80 hover:bg-white rounded-full shadow-md flex items-center justify-center transition-all hover:scale-110"
      >
        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* ── Dots de navegación ── */}
      {products.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {products.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Ir al producto ${i + 1}`}
              className={`rounded-full transition-all duration-300 ${
                i === current
                  ? 'w-6 h-2 bg-pink-600'
                  : 'w-2 h-2 bg-pink-300 hover:bg-pink-500'
              }`}
            />
          ))}
        </div>
      )}

      {/* ── Contador de slide ── */}
      <div className="absolute top-4 right-4 text-xs text-gray-500 bg-white/70 rounded-full px-3 py-1">
        {current + 1} / {products.length}
      </div>
    </div>
  )
}
