'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/useAuthStore'
import { toast } from 'react-hot-toast'
import api from '@/lib/api'
import type { Order, ApiResponse } from '@/types'
import Link from 'next/link'

const ORDER_STATUSES = [
    { value: 'PENDING', label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'PROCESSING', label: 'En Proceso', color: 'bg-blue-100 text-blue-800' },
    { value: 'SHIPPED', label: 'Enviado', color: 'bg-purple-100 text-purple-800' },
    { value: 'DELIVERED', label: 'Entregado', color: 'bg-green-100 text-green-800' },
    { value: 'CANCELLED', label: 'Cancelado', color: 'bg-red-100 text-red-800' },
]

export default function AdminOrdersPage() {
    const { user, isAuthenticated, isAdmin, _hasHydrated } = useAuthStore()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
    const [updatingStatus, setUpdatingStatus] = useState<number | null>(null)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (mounted && _hasHydrated) {
            if (!isAuthenticated()) {
                router.push('/login?redirect=/admin/pedidos')
            } else if (!isAdmin()) {
                router.push('/')
            }
        }
    }, [mounted, _hasHydrated, isAuthenticated, isAdmin, router])

    useEffect(() => {
        if (mounted && _hasHydrated && isAdmin()) {
            fetchOrders()
        }
    }, [mounted, _hasHydrated, isAdmin])

    const fetchOrders = async () => {
        try {
            setLoading(true)
            const response = await api.get<ApiResponse<Order[]>>('/admin/orders')
            if (response.data.success && response.data.data) {
                setOrders(response.data.data)
            }
        } catch (error: any) {
            console.error('Error fetching orders:', error)
            setOrders([])
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateStatus = async (orderId: number, newStatus: string) => {
        setUpdatingStatus(orderId)
        try {
            const response = await api.patch(`/orders/${orderId}/status?status=${newStatus}`)
            if (response.data.success) {
                toast.success('Estado actualizado correctamente')
                fetchOrders()
            }
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Error actualizando estado')
        } finally {
            setUpdatingStatus(null)
        }
    }

    const getStatusConfig = (status: string) => {
        return ORDER_STATUSES.find(s => s.value === status) || ORDER_STATUSES[0]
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
                    <h1 className="text-3xl font-bold">Gestión de Pedidos</h1>
                    <p className="text-gray-600 mt-1">Administrá los pedidos de los clientes</p>
                </div>
                <Link
                    href="/admin"
                    className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 font-semibold"
                >
                    ← Volver
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Total Pedidos</div>
                    <div className="text-2xl font-bold text-gray-900">{orders.length}</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Pendientes</div>
                    <div className="text-2xl font-bold text-yellow-600">
                        {orders.filter(o => o.status === 'PENDING').length}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">En Proceso</div>
                    <div className="text-2xl font-bold text-blue-600">
                        {orders.filter(o => o.status === 'PROCESSING').length}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Enviados</div>
                    <div className="text-2xl font-bold text-purple-600">
                        {orders.filter(o => o.status === 'SHIPPED').length}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Entregados</div>
                    <div className="text-2xl font-bold text-green-600">
                        {orders.filter(o => o.status === 'DELIVERED').length}
                    </div>
                </div>
            </div>

            {/* Orders Table */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : orders.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                    <svg
                        className="mx-auto h-12 w-12 text-gray-400 mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                        />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No hay pedidos aún</h3>
                    <p className="text-gray-500">
                        Los pedidos de los clientes aparecerán aquí cuando se realicen compras.
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Pedido #
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Cliente
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Fecha
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Total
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
                                {orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">#{order.id}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{order.userEmail}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {new Date(order.createdAt).toLocaleDateString('es-AR')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                ${order.total.toLocaleString('es-AR')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                                                disabled={updatingStatus === order.id}
                                                className={`px-2 py-1 text-xs font-semibold rounded-lg border-0 cursor-pointer ${getStatusConfig(order.status).color} ${updatingStatus === order.id ? 'opacity-50' : ''}`}
                                            >
                                                {ORDER_STATUSES.map((status) => (
                                                    <option key={status.value} value={status.value}>
                                                        {status.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => setSelectedOrder(order)}
                                                className="text-primary-600 hover:text-primary-900"
                                            >
                                                Ver Detalle
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Order Detail Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-2xl font-bold">Pedido #{selectedOrder.id}</h3>
                                <p className="text-gray-600">
                                    {new Date(selectedOrder.createdAt).toLocaleString('es-AR')}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Status */}
                            <div className="flex items-center gap-4">
                                <span className="text-sm font-medium text-gray-700">Estado:</span>
                                <select
                                    value={selectedOrder.status}
                                    onChange={(e) => {
                                        handleUpdateStatus(selectedOrder.id, e.target.value)
                                        setSelectedOrder({ ...selectedOrder, status: e.target.value })
                                    }}
                                    className={`px-3 py-2 text-sm font-semibold rounded-lg border-0 cursor-pointer ${getStatusConfig(selectedOrder.status).color}`}
                                >
                                    {ORDER_STATUSES.map((status) => (
                                        <option key={status.value} value={status.value}>
                                            {status.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Customer Info */}
                            <div>
                                <h4 className="font-semibold mb-2">Cliente</h4>
                                <p className="text-gray-700">{selectedOrder.userEmail}</p>
                            </div>

                            {/* Items */}
                            <div>
                                <h4 className="font-semibold mb-3">Productos</h4>
                                <div className="space-y-3">
                                    {selectedOrder.items.map((item) => (
                                        <div key={item.id} className="flex justify-between items-center border-b pb-3">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={item.productImage}
                                                    alt={item.productName}
                                                    className="w-16 h-16 object-cover rounded"
                                                />
                                                <div>
                                                    <p className="font-medium">{item.productName}</p>
                                                    <p className="text-sm text-gray-600">Cantidad: {item.quantity}</p>
                                                </div>
                                            </div>
                                            <p className="font-semibold">${item.price.toLocaleString('es-AR')}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Shipping Address */}
                            <div>
                                <h4 className="font-semibold mb-2">Dirección de Envío</h4>
                                <p className="text-gray-700">
                                    {selectedOrder.shippingAddress.street} {selectedOrder.shippingAddress.number}
                                    <br />
                                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state}
                                    <br />
                                    CP: {selectedOrder.shippingAddress.zipCode}
                                </p>
                            </div>

                            {/* Total */}
                            <div className="border-t pt-4">
                                <div className="flex justify-between items-center text-xl font-bold">
                                    <span>Total</span>
                                    <span>${selectedOrder.total.toLocaleString('es-AR')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end mt-6 pt-4 border-t">
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
