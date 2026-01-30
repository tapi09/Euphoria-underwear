'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/useAuthStore'
import { orderAPI } from '@/lib/api'
import type { Order } from '@/types'
import Link from 'next/link'

export default function MyOrdersPage() {
    const { isAuthenticated, user } = useAuthStore()
    const router = useRouter()
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login?redirect=/mis-pedidos')
            return
        }

        const fetchOrders = async () => {
            try {
                const response = await orderAPI.getMyOrders()
                if (response.success && response.data) {
                    setOrders(response.data)
                }
            } catch (error) {
                console.error('Error fetching orders:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchOrders()
    }, [isAuthenticated, router])

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <p>Cargando tus pedidos...</p>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Mis Pedidos</h1>

            {orders.length === 0 ? (
                <div className="text-center bg-gray-50 rounded-lg p-12">
                    <p className="text-xl text-gray-600 mb-6">Aún no has realizado ninguna compra.</p>
                    <Link
                        href="/productos"
                        className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                    >
                        Ir a la Tienda
                    </Link>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map((order) => (
                        <div key={order.id} className="bg-white rounded-lg shadow-md p-6 border">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 border-b pb-4">
                                <div>
                                    <p className="font-bold text-lg">Pedido #{order.id}</p>
                                    <p className="text-gray-500 text-sm">{new Date(order.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="mt-2 md:mt-0">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                        order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                        {order.status}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex justify-between text-sm">
                                        <span>{item.productName} x{item.quantity}</span>
                                        <span>${(item.price * item.quantity).toLocaleString('es-AR')}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 pt-4 border-t flex justify-between font-bold text-lg">
                                <span>Total</span>
                                <span className="text-primary-600">${order.total.toLocaleString('es-AR')}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
