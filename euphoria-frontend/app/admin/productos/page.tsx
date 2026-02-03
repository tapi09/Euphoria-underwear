'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/useAuthStore'
import { toast } from 'react-hot-toast'
import api from '@/lib/api'
import type { Product, ApiResponse, PageResponse, Category } from '@/types'
import Link from 'next/link'

interface ProductFormData {
    name: string
    description: string
    price: string
    category: string
    mainImage: string
    images: string[]
    stock: string
    metaTitle: string
    metaDescription: string
    active: boolean
}

const emptyForm: ProductFormData = {
    name: '',
    description: '',
    price: '',
    category: '',
    mainImage: '',
    images: [],
    stock: '',
    metaTitle: '',
    metaDescription: '',
    active: true
}

export default function AdminProductsPage() {
    const { user, isAuthenticated, isAdmin, _hasHydrated } = useAuthStore()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [products, setProducts] = useState<Product[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [deleteModal, setDeleteModal] = useState<number | null>(null)
    
    // Modal states
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [showEditModal, setShowEditModal] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)
    const [formData, setFormData] = useState<ProductFormData>(emptyForm)
    const [saving, setSaving] = useState(false)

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
            fetchCategories()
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

    const fetchCategories = async () => {
        try {
            const response = await api.get<ApiResponse<Category[]>>('/categories')
            if (response.data.success && response.data.data) {
                setCategories(response.data.data)
            }
        } catch (error: any) {
            console.error('Error cargando categorías')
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

    const handleToggleActive = async (id: number) => {
        try {
            await api.patch(`/products/${id}/toggle-active`)
            toast.success('Estado actualizado')
            fetchProducts()
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Error actualizando estado')
        }
    }

    const openCreateModal = () => {
        setFormData(emptyForm)
        setShowCreateModal(true)
    }

    const openEditModal = (product: Product) => {
        setEditingProduct(product)
        setFormData({
            name: product.name,
            description: product.description,
            price: product.price.toString(),
            category: product.category,
            mainImage: product.mainImage || '',
            images: product.images || [],
            stock: product.stock.toString(),
            metaTitle: product.metaTitle || '',
            metaDescription: product.metaDescription || '',
            active: product.active
        })
        setShowEditModal(true)
    }

    const handleCreateProduct = async () => {
        if (!formData.name || !formData.price || !formData.category || !formData.stock) {
            toast.error('Complete los campos obligatorios')
            return
        }

        setSaving(true)
        try {
            const payload = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                category: formData.category,
                mainImage: formData.mainImage || 'https://via.placeholder.com/400',
                images: formData.images,
                stock: parseInt(formData.stock),
                metaTitle: formData.metaTitle,
                metaDescription: formData.metaDescription
            }

            await api.post('/products', payload)
            toast.success('Producto creado exitosamente')
            setShowCreateModal(false)
            setFormData(emptyForm)
            fetchProducts()
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Error creando producto')
        } finally {
            setSaving(false)
        }
    }

    const handleUpdateProduct = async () => {
        if (!editingProduct) return
        if (!formData.name || !formData.price || !formData.category) {
            toast.error('Complete los campos obligatorios')
            return
        }

        setSaving(true)
        try {
            const payload = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                category: formData.category,
                mainImage: formData.mainImage,
                images: formData.images,
                stock: parseInt(formData.stock),
                active: formData.active,
                metaTitle: formData.metaTitle,
                metaDescription: formData.metaDescription
            }

            await api.put(`/products/${editingProduct.id}`, payload)
            toast.success('Producto actualizado exitosamente')
            setShowEditModal(false)
            setEditingProduct(null)
            setFormData(emptyForm)
            fetchProducts()
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Error actualizando producto')
        } finally {
            setSaving(false)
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
                        onClick={openCreateModal}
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
                                            <button
                                                onClick={() => handleToggleActive(product.id)}
                                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full cursor-pointer transition-colors ${product.active
                                                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                                        : 'bg-red-100 text-red-800 hover:bg-red-200'
                                                    }`}
                                            >
                                                {product.active ? 'Activo' : 'Inactivo'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => openEditModal(product)}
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

            {/* Create Product Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">Crear Nuevo Producto</h3>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nombre *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    placeholder="Nombre del producto"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Descripción
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    placeholder="Descripción del producto"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Precio *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Stock *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        placeholder="0"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Categoría *
                                </label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                >
                                    <option value="">Seleccionar categoría</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.slug}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    URL de Imagen Principal
                                </label>
                                <input
                                    type="text"
                                    value={formData.mainImage}
                                    onChange={(e) => setFormData({ ...formData, mainImage: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    placeholder="https://..."
                                />
                            </div>

                            <div className="border-t pt-4">
                                <h4 className="font-medium text-gray-700 mb-2">SEO (Opcional)</h4>
                                <div className="space-y-3">
                                    <input
                                        type="text"
                                        value={formData.metaTitle}
                                        onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        placeholder="Meta Title (máx. 70 caracteres)"
                                        maxLength={70}
                                    />
                                    <input
                                        type="text"
                                        value={formData.metaDescription}
                                        onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        placeholder="Meta Description (máx. 160 caracteres)"
                                        maxLength={160}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleCreateProduct}
                                disabled={saving}
                                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                            >
                                {saving ? 'Guardando...' : 'Crear Producto'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Product Modal */}
            {showEditModal && editingProduct && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">Editar Producto</h3>
                            <button
                                onClick={() => { setShowEditModal(false); setEditingProduct(null) }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nombre *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Descripción
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Precio *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Stock *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Categoría *
                                </label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                >
                                    <option value="">Seleccionar categoría</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.slug}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    URL de Imagen Principal
                                </label>
                                <input
                                    type="text"
                                    value={formData.mainImage}
                                    onChange={(e) => setFormData({ ...formData, mainImage: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="active"
                                    checked={formData.active}
                                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                />
                                <label htmlFor="active" className="text-sm font-medium text-gray-700">
                                    Producto Activo
                                </label>
                            </div>

                            <div className="border-t pt-4">
                                <h4 className="font-medium text-gray-700 mb-2">SEO (Opcional)</h4>
                                <div className="space-y-3">
                                    <input
                                        type="text"
                                        value={formData.metaTitle}
                                        onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        placeholder="Meta Title (máx. 70 caracteres)"
                                        maxLength={70}
                                    />
                                    <input
                                        type="text"
                                        value={formData.metaDescription}
                                        onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        placeholder="Meta Description (máx. 160 caracteres)"
                                        maxLength={160}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                            <button
                                onClick={() => { setShowEditModal(false); setEditingProduct(null) }}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleUpdateProduct}
                                disabled={saving}
                                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                            >
                                {saving ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                        </div>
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
