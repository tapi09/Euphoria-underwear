import Image from 'next/image'

export default function NosotrosPage() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center justify-center bg-gradient-to-r from-pink-50 to-purple-50">
        <div className="text-center z-10 px-4">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">Nuestra Historia</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Desde Buenos Aires, creando lencería que celebra la confianza y la elegancia de cada mujer.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl">
              <Image
                src="https://images.unsplash.com/photo-1574623812197-ce8f8b4e9f9b?w=800"
                alt="Diseño Euphoria"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-6">Esencia Euphoria</h2>
              <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
                <p>
                  Euphoria nació de la pasión por los detalles y la convicción de que la lencería es mucho más que una prenda: es una expresión de amor propio. Cada uno de nuestros conjuntos es diseñado y fabricado en Argentina, cuidando la calidad de los materiales y la comodidad en cada costura.
                </p>
                <p>
                  Nuestra misión es empoderar a las mujeres a través de diseños que fusionan la sensualidad clásica con la modernidad, asegurando un calce perfecto para todos los cuerpos.
                </p>
                <div className="pt-8">
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <h4 className="font-bold text-primary-600 text-2xl">100%</h4>
                      <p className="text-sm text-gray-500 uppercase tracking-wider">Industria Nacional</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-primary-600 text-2xl">Premium</h4>
                      <p className="text-sm text-gray-500 uppercase tracking-wider">Calidad Garantizada</p>
                    </div>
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

