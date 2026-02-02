import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Envíos | Euphoria Underwear',
    description: 'Información sobre envíos y tiempos de entrega de Euphoria Underwear',
}

export default function EnviosPage() {
    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">Envíos</h1>
                    <p className="text-lg text-gray-600">
                        Información sobre nuestros envíos y tiempos de entrega
                    </p>
                </div>

                {/* Contenido Principal */}
                <div className="bg-white rounded-lg shadow-md p-8 space-y-8">
                    {/* Métodos de Envío */}
                    <section>
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                            </svg>
                            Métodos de Envío
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Envío Estándar */}
                            <div className="border rounded-lg p-6 hover:shadow-lg transition-shadow">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-lg font-semibold">Envío Estándar</h3>
                                    <span className="bg-green-100 text-green-800 text-sm font-semibold px-3 py-1 rounded-full">
                                        GRATIS
                                    </span>
                                </div>
                                <p className="text-gray-600 mb-3">Compras superiores a $15.000</p>
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span>5-7 días hábiles</span>
                                </div>
                            </div>

                            {/* Envío Express */}
                            <div className="border rounded-lg p-6 hover:shadow-lg transition-shadow border-primary-200 bg-primary-50">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-lg font-semibold">Envío Express</h3>
                                    <span className="bg-primary-600 text-white text-sm font-semibold px-3 py-1 rounded-full">
                                        $1.500
                                    </span>
                                </div>
                                <p className="text-gray-600 mb-3">Recibí tu pedido más rápido</p>
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span>2-3 días hábiles</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Zonas de Envío */}
                    <section>
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Zonas de Envío
                        </h2>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="bg-primary-100 rounded-full p-2 mt-1">
                                    <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Capital Federal y GBA</h3>
                                    <p className="text-gray-600">Envíos a toda CABA y Gran Buenos Aires</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="bg-primary-100 rounded-full p-2 mt-1">
                                    <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Interior del País</h3>
                                    <p className="text-gray-600">Todas las provincias de Argentina</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Seguimiento */}
                    <section>
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            Seguimiento de Pedido
                        </h2>
                        <div className="bg-gray-50 rounded-lg p-6">
                            <p className="text-gray-700 mb-4">
                                Una vez que tu pedido sea despachado, recibirás un email con:
                            </p>
                            <ul className="space-y-2 text-gray-600">
                                <li className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
                                    Número de seguimiento
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
                                    Link para rastrear tu envío
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
                                    Fecha estimada de entrega
                                </li>
                            </ul>
                        </div>
                    </section>

                    {/* Importante */}
                    <section className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                        <h3 className="font-semibold text-yellow-900 mb-3 flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            Información Importante
                        </h3>
                        <ul className="space-y-2 text-yellow-900 text-sm">
                            <li>• Los plazos de entrega comienzan a contar desde la confirmación del pago</li>
                            <li>• Los tiempos son estimados y pueden variar según la zona</li>
                            <li>• Es necesario que haya alguien para recibir el pedido</li>
                        </ul>
                    </section>

                    {/* Contacto */}
                    <section className="text-center pt-6 border-t">
                        <h3 className="font-semibold mb-3">¿Tenés dudas sobre tu envío?</h3>
                        <p className="text-gray-600 mb-4">Contactanos y te ayudamos</p>
                        <div className="flex justify-center gap-4">
                            <a
                                href="/contacto"
                                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold"
                            >
                                Contactar
                            </a>
                            <a
                                href="/mis-pedidos"
                                className="border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                            >
                                Ver mis pedidos
                            </a>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}