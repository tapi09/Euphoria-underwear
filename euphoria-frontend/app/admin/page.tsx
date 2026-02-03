'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/useAuthStore'
import Link from 'next/link'

export default function AdminDashboard() {
    const { user, isAuthenticated, isAdmin, _hasHydrated } = useAuthStore()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (mounted && _hasHydrated) {
            if (!isAuthenticated()) {
                router.push('/login?redirect=/admin')
            } else if (!isAdmin()) {
                router.push('/')
            }
        }
    }, [mounted, _hasHydrated, isAuthenticated, isAdmin, router])

    if (!mounted || !_hasHydrated || !user) {
        return (
            <div className="container mx-auto px-4 py-12 flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Panel de Administración</h1>
                <Link href="/" className="text-primary-600 hover:text-primary-700 font-medium">
                    ← Volver a la Tienda
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Card: Productos */}
                <div className="bg-white p-6 rounded-lg shadow-md border hover:shadow-lg transition-shadow">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 text-blue-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold mb-2 text-gray-800">Productos</h2>
                    <p className="text-gray-600 mb-6">Gestionar inventario, precios y stock del catálogo.</p>
                    <Link
                        href="/admin/productos"
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full transition-colors flex items-center justify-center gap-2"
                    >
                        <span>Gestionar Productos</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                {/* Card: Órdenes */}
                <div className="bg-white p-6 rounded-lg shadow-md border hover:shadow-lg transition-shadow">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 text-green-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold mb-2 text-gray-800">Órdenes</h2>
                    <p className="text-gray-600 mb-6">Ver y actualizar el estado de los pedidos realizados.</p>
                    <Link
                        href="/admin/pedidos"
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full transition-colors flex items-center justify-center gap-2"
                    >
                        <span>Ver Pedidos</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                {/* Card: Usuarios */}
                <div className="bg-white p-6 rounded-lg shadow-md border hover:shadow-lg transition-shadow">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 text-purple-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 01-9-3.833M18.75 11.25a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold mb-2 text-gray-800">Usuarios</h2>
                    <p className="text-gray-600 mb-6">Administrar roles y perfiles de usuarios registrados.</p>
                    <Link
                        href="/admin/usuarios"
                        className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 w-full transition-colors flex items-center justify-center gap-2"
                    >
                        <span>Ver Usuarios</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                {/* Card: Categorías */}
                <div className="bg-white p-6 rounded-lg shadow-md border hover:shadow-lg transition-shadow">
                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4 text-yellow-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold mb-2 text-gray-800">Categorías</h2>
                    <p className="text-gray-600 mb-6">Gestionar categorías de productos del catálogo.</p>
                    <Link
                        href="/admin/categorias"
                        className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 w-full transition-colors flex items-center justify-center gap-2"
                    >
                        <span>Gestionar Categorías</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                {/* Card: Contenido */}
                <div className="bg-white p-6 rounded-lg shadow-md border hover:shadow-lg transition-shadow">
                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4 text-indigo-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold mb-2 text-gray-800">Contenido</h2>
                    <p className="text-gray-600 mb-6">Editar secciones de contenido como "Sobre Nosotros".</p>
                    <Link
                        href="/admin/contenido"
                        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 w-full transition-colors flex items-center justify-center gap-2"
                    >
                        <span>Editar Contenido</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                {/* Card: Envíos */}
                <div className="bg-white p-6 rounded-lg shadow-md border hover:shadow-lg transition-shadow">
                    <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4 text-pink-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold mb-2 text-gray-800">Envíos</h2>
                    <p className="text-gray-600 mb-6">Configurar precios y opciones de envío.</p>
                    <Link
                        href="/admin/envios"
                        className="bg-pink-600 text-white px-4 py-2 rounded hover:bg-pink-700 w-full transition-colors flex items-center justify-center gap-2"
                    >
                        <span>Configurar Envíos</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>
            </div>

            {/* Info Section */}
            <div className="mt-12 bg-gray-50 p-6 rounded-lg border border-gray-200">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Información del Sistema
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <p className="text-sm text-gray-500">Sesión iniciada como:</p>
                        <p className="font-medium text-gray-900">{user.email}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Rol asignado:</p>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                            {user.role}
                        </span>
                    </div>
                </div>
            </div>

            {/* Quick Stats - Optional */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow border">
                    <div className="text-sm text-gray-500">Estado del Sistema</div>
                    <div className="text-lg font-semibold text-green-600 mt-1">✓ Operativo</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow border">
                    <div className="text-sm text-gray-500">Backend</div>
                    <div className="text-lg font-semibold text-blue-600 mt-1">Spring Boot 3</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow border">
                    <div className="text-sm text-gray-500">Frontend</div>
                    <div className="text-lg font-semibold text-purple-600 mt-1">Next.js 14</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow border">
                    <div className="text-sm text-gray-500">Base de Datos</div>
                    <div className="text-lg font-semibold text-orange-600 mt-1">MySQL 8</div>
                </div>
            </div>
        </div>
    )
}
