import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Cambios y Devoluciones | Euphoria Underwear',
    description: 'Política de cambios y devoluciones de Euphoria Underwear',
}

export default function CambiosDevolucionesPage() {
    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">Cambios y Devoluciones</h1>
                    <p className="text-lg text-gray-600">
                        Conocé nuestra política de cambios y devoluciones
                    </p>
                </div>

                {/* Alerta Importante - Ropa Interior */}
                <div className="bg-red-50 border-l-4 border-red-500 p-6 mb-8 rounded-lg">
                    <div className="flex items-start gap-4">
                        <div className="bg-red-100 rounded-full p-2 shrink-0">
                            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-red-900 mb-2">
                                Importante: Ropa Interior Sin Cambio
                            </h3>
                            <p className="text-red-800 leading-relaxed">
                                Por motivos de higiene y seguridad, <strong>los artículos de ropa interior NO admiten cambios ni devoluciones</strong> una vez recibidos,
                                excepto en casos de defectos de fábrica o error en el envío.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Contenido Principal */}
                <div className="bg-white rounded-lg shadow-md p-8 space-y-8">
                    {/* Excepciones */}
                    <section>
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Casos Excepcionales
                        </h2>
                        <p className="text-gray-600 mb-4">
                            Aceptamos devoluciones ÚNICAMENTE en los siguientes casos:
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
                                <h3 className="font-semibold mb-2 flex items-center gap-2">
                                    <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">VÁLIDO</span>
                                    Defecto de Fábrica
                                </h3>
                                <p className="text-sm text-gray-600">
                                    Producto con fallas de fabricación evidentes (costuras rotas, manchas, etc.)
                                </p>
                            </div>

                            <div className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
                                <h3 className="font-semibold mb-2 flex items-center gap-2">
                                    <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">VÁLIDO</span>
                                    Error en el Envío
                                </h3>
                                <p className="text-sm text-gray-600">
                                    Recibiste un producto diferente al que compraste (talle, color, modelo)
                                </p>
                            </div>

                            <div className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
                                <h3 className="font-semibold mb-2 flex items-center gap-2">
                                    <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">VÁLIDO</span>
                                    Producto Dañado
                                </h3>
                                <p className="text-sm text-gray-600">
                                    El producto llegó dañado durante el transporte
                                </p>
                            </div>

                            <div className="border rounded-lg p-4 hover:shadow-lg transition-shadow bg-gray-50">
                                <h3 className="font-semibold mb-2 flex items-center gap-2">
                                    <span className="bg-red-100 text-red-800 text-xs font-semibold px-2 py-1 rounded">NO VÁLIDO</span>
                                    Cambio de Opinión
                                </h3>
                                <p className="text-sm text-gray-600">
                                    Por higiene, no aceptamos cambios por "no me gustó" o "elegí mal el talle"
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Proceso de Reclamo */}
                    <section>
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                            Cómo Realizar un Reclamo
                        </h2>
                        <div className="space-y-4">
                            <div className="flex items-start gap-4">
                                <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold shrink-0">
                                    1
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Contactanos dentro de las 48 horas</h3>
                                    <p className="text-gray-600">
                                        Envianos un email a <strong>reclamos@euphoria.com</strong> con tu número de pedido
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold shrink-0">
                                    2
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Enviá fotos del problema</h3>
                                    <p className="text-gray-600">
                                        Adjuntá fotos claras del defecto o error (etiquetas, costuras, packaging)
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold shrink-0">
                                    3
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Esperá nuestra respuesta</h3>
                                    <p className="text-gray-600">
                                        Evaluamos el caso en 24-48hs y te informamos la resolución
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold shrink-0">
                                    4
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Solución</h3>
                                    <p className="text-gray-600">
                                        Si el reclamo es válido, te enviamos un reemplazo o te devolvemos el dinero
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Condiciones */}
                    <section>
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Condiciones para Devolución Válida
                        </h2>
                        <div className="bg-gray-50 rounded-lg p-6">
                            <ul className="space-y-3 text-gray-700">
                                <li className="flex items-start gap-3">
                                    <svg className="w-5 h-5 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>El producto debe estar <strong>sin usar</strong> y <strong>con todas sus etiquetas</strong> originales</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <svg className="w-5 h-5 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>Debe estar en su <strong>packaging original</strong> sin daños</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <svg className="w-5 h-5 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>El reclamo debe hacerse dentro de las <strong>48 horas</strong> de recibido</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <svg className="w-5 h-5 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>Conservá el comprobante de compra y el número de seguimiento</span>
                                </li>
                            </ul>
                        </div>
                    </section>

                    {/* Guía de Talles */}
                    <section className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                        <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Evitá Errores de Talle
                        </h3>
                        <p className="text-blue-900 mb-3">
                            Como no aceptamos cambios por error de talle, te recomendamos:
                        </p>
                        <ul className="space-y-2 text-blue-900 text-sm">
                            <li>• Consultá nuestra guía de talles antes de comprar</li>
                            <li>• Si tenés dudas entre dos talles, optá por el más grande</li>
                            <li>• Leé las medidas exactas en la descripción de cada producto</li>
                            <li>• Si necesitás ayuda, consultanos antes de comprar</li>
                        </ul>
                    </section>

                    {/* Contacto */}
                    <section className="text-center pt-6 border-t">
                        <h3 className="font-semibold mb-3">¿Tenés un problema con tu pedido?</h3>
                        <p className="text-gray-600 mb-4">Estamos para ayudarte</p>
                        <div className="flex justify-center gap-4">
                            <a
                                href="mailto:reclamos@euphoria.com"
                                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold"
                            >
                                Enviar Reclamo
                            </a>
                            <a
                                href="/contacto"
                                className="border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                            >
                                Contactar Soporte
                            </a>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}