'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/useAuthStore'
import { toast } from 'react-hot-toast'
import api from '@/lib/api'
import type { Product, ApiResponse, PageResponse } from '@/types'
import Link from 'next/link'

export default function AdminProductsPage() {
    const { user, isAuthenticated, isAdmin, _hasHydrated } = useAuthStore()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [deleteModal, setDeleteModal] = useState<number | null>(null)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (mounted && _hasHydrated) {
            if (!isAuthenticated()) {
                router.push('/login?redirect=/admin/productos')
            } else if (!isAdmin()) {
                router.push('/')
            }
        }
    }, [mounted, _hasHydrated, isAuthenticated, isAdmin, router])

    useEffect(() => {
        if (mounted && _hasHydrated && isAdmin()) {
            fetchProducts()
        }
    }, [mounted, _hasHydrated, isAdmin])

    const fetchProducts = async () => {
        try {
            setLoading(true)
            const response = await api.get<ApiResponse<PageResponse<Product>>>('/products?size=100')
            if (response.data.success && response.data.data) {
                setProducts(response.data.data.content)
            }
        } catch (error: any) {
            toast.error('Error cargando productos')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`/products/${id}`)
            toast.success('Producto eliminado')
            fetchProducts()
            setDeleteModal(null)
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Error eliminando producto')
        }
    }

    if (!mounted || !_hasHydrated || !user) {
        return (
            <div className="container mx-auto px-4 py-12 flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Gestión de Productos</h1>
                    <p className="text-gray-600 mt-1">Administrá el catálogo de productos</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => toast('Funcionalidad de crear producto - Próximamente')}
                        className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 font-semibold flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Nuevo Producto
                    </button>
                    <Link
                        href="/admin"
                        className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 font-semibold"
                    >
                        ← Volver
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Total Productos</div>
                    <div className="text-2xl font-bold text-gray-900">{products.length}</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Productos Activos</div>
                    <div className="text-2xl font-bold text-green-600">
                        {products.filter(p => p.active).length}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Sin Stock</div>
                    <div className="text-2xl font-bold text-red-600">
                        {products.filter(p => p.stock === 0).length}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Stock Total</div>
                    <div className="text-2xl font-bold text-blue-600">
                        {products.reduce((acc, p) => acc + p.stock, 0)}
                    </div>
                </div>
            </div>

            {/* Products Table */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Producto
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Categoría
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Precio
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Stock
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Estado
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {products.map((product) => (
                                    <tr key={product.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <img
                                                    src={product.mainImage}
                                                    alt={product.name}
                                                    className="h-10 w-10 rounded-lg object-cover"
                                                />
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {product.name}
                                                    </div>
                                                    <div className="text-sm text-gray-500">{product.slug}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                {product.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            ${product.price.toLocaleString('es-AR')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`text-sm font-medium ${product.stock === 0
                                                        ? 'text-red-600'
                                                        : product.stock < 10
                                                            ? 'text-yellow-600'
                                                            : 'text-green-600'
                                                    }`}
                                            >
                                                {product.stock} unidades
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.active
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                    }`}
                                            >
                                                {product.active ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => toast('Edición de producto - Próximamente')}
                                                className="text-primary-600 hover:text-primary-900 mr-4"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => setDeleteModal(product.id)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-bold mb-4">Confirmar Eliminación</h3>
                        <p className="text-gray-600 mb-6">
                            ¿Estás seguro de que querés eliminar este producto? Esta acción marcará el producto
                            como inactivo.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setDeleteModal(null)}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={() => handleDelete(deleteModal)}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
