import Link from 'next/link'
import Image from 'next/image'

export default function CategoriasPage() {
  const categorias = [
    { name: 'Conjuntos', slug: 'conjuntos', image: 'https://images.unsplash.com/photo-1566206091558-7f218b696731?w=600' },
    { name: 'Bombachas', slug: 'bombachas', image: 'https://images.unsplash.com/photo-1583846499230-b2c3c4e5c5f0?w=600' },
    { name: 'Corpiños', slug: 'corpinos', image: 'https://images.unsplash.com/photo-1574623812197-ce8f8b4e9f9b?w=600' },
    { name: 'Bikinis', slug: 'bikinis', image: 'https://images.unsplash.com/photo-1582639590011-f5a8416d1101?w=600' },
  ]

  return (
    <div className="bg-white min-h-screen py-16">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-12 text-center">Nuestras Colecciones</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {categorias.map((cat) => (
            <Link
              key={cat.slug}
              href={`/productos?category=${cat.slug}`}
              className="group relative h-[400px] rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
                <h2 className="text-3xl font-bold text-white mb-2">{cat.name}</h2>
                <span className="text-primary-300 font-medium group-hover:translate-x-2 transition-transform inline-flex items-center gap-2">
                  Ver Colección
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

