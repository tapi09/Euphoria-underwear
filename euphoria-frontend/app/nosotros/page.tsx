'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { contentAPI } from '@/lib/api'

export default function NosotrosPage() {
  const [content, setContent] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadContent() {
      try {
        // Try to get dynamic content
        const response = await contentAPI.getByKey('sobre_nosotros')
        if (response.success && response.data) {
          setContent(response.data)
        }
      } catch (error) {
        console.error('Error loading content', error)
      } finally {
        setLoading(false)
      }
    }
    loadContent()
  }, [])

  const defaultContent = {
    title: "Nuestra Historia",
    content: "Desde Buenos Aires, creando lencería que celebra la confianza y la elegancia de cada mujer.\n\nEuphoria nació de la pasión por los detalles y la convicción de que la lencería es mucho más que una prenda: es una expresión de amor propio. Cada uno de nuestros conjuntos es diseñado y fabricado en Argentina, cuidando la calidad de los materiales y la comodidad en cada costura.\n\nNuestra misión es empoderar a las mujeres a través de diseños que fusionan la sensualidad clásica con la modernidad, asegurando un calce perfecto para todos los cuerpos.",
    imageUrl: "https://images.unsplash.com/photo-1574623812197-ce8f8b4e9f9b?w=800"
  }

  const displayContent = content || defaultContent
  // If content exists, it overrides title/content. Image might come from content.imageUrl

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center justify-center bg-gradient-to-r from-pink-50 to-purple-50">
        <div className="text-center z-10 px-4">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">{displayContent.title}</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {displayContent.content.split('\n')[0]}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl">
              <Image
                src={displayContent.imageUrl || defaultContent.imageUrl}
                alt="Diseño Euphoria"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-6">Esencia Euphoria</h2>
              <div className="space-y-6 text-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
                {displayContent.content}
              </div>

              <div className="pt-8">
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-bold text-pink-600 text-2xl">100%</h4>
                    <p className="text-sm text-gray-500 uppercase tracking-wider">Industria Nacional</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-pink-600 text-2xl">Premium</h4>
                    <p className="text-sm text-gray-500 uppercase tracking-wider">Calidad Garantizada</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
