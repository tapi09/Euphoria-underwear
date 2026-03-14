import Link from 'next/link'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import ProductGrid from '@/components/ProductGrid'

// Carga dinámica del carousel para evitar problemas de hidratación SSR
const ProductCarousel = dynamic(() => import('@/components/ProductCarousel'), { ssr: false })

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative h-[600px] bg-gradient-to-r from-pink-100 to-purple-100">
        <div className="container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Lencería que te hace sentir
              <span className="text-primary-600"> increíble</span>
            </h1>
            <p className="text-xl text-gray-700 mb-8">
              Descubrí nuestra colección de lencería femenina premium. Diseños únicos, calidad superior.
            </p>
            <Link
              href="/productos"
              className="inline-block bg-primary-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Ver Productos
            </Link>
          </div>
        </div>
      </section>

      {/* Carousel de productos destacados — Bug 5 */}
      <section className="py-10 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">Productos Destacados</h2>
          <ProductCarousel />
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Categorías</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Conjuntos', slug: 'conjuntos', image: 'https://images.unsplash.com/photo-1566206091558-7f218b696731?w=400' },
              { name: 'Bombachas', slug: 'bombachas', image: 'https://images.unsplash.com/photo-1583846499230-b2c3c4e5c5f0?w=400' },
              { name: 'Corpiños', slug: 'corpinos', image: 'https://images.unsplash.com/photo-1574623812197-ce8f8b4e9f9b?w=400' },
              { name: 'Bikinis', slug: 'bikinis', image: 'https://images.unsplash.com/photo-1582639590011-f5a8416d1101?w=400' },
            ].map((category) => (
              <Link
                key={category.slug}
                href={`/productos?category=${category.slug}`}
                className="group relative h-64 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                  <h3 className="text-white text-2xl font-bold p-6">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Productos Destacados</h2>
          <ProductGrid limit={8} />
        </div>
      </section>

      {/* USP Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Calidad Premium</h3>
              <p className="text-gray-600">Materiales de primera calidad seleccionados cuidadosamente</p>
            </div>
            <div>
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h18v18H3V3z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Envíos a Todo el País</h3>
              <p className="text-gray-600">Recibí tu pedido en la puerta de tu casa</p>
            </div>
            <div>
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Pago Seguro</h3>
              <p className="text-gray-600">Todas las formas de pago con MercadoPago</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
