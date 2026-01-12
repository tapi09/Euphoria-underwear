'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { useCartStore } from '@/store/useCartStore'
import { useAuthStore } from '@/store/useAuthStore'
import { orderAPI, paymentAPI } from '@/lib/api'
import type { ShippingAddress } from '@/types'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getTotal, clearCart } = useCartStore()
  const user = useAuthStore((state) => state.user)
  const [loading, setLoading] = useState(false)

  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    street: '',
    number: '',
    floor: '',
    apartment: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Argentina',
    reference: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const orderItems = items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        variant: item.variant,
      }))

      const orderResponse = await orderAPI.create({
        items: orderItems,
        shippingAddress,
      })

      if (!orderResponse.success || !orderResponse.data) {
        throw new Error('Error creando orden')
      }

      const paymentResponse = await paymentAPI.createPreference(orderResponse.data.id)

      if (!paymentResponse.success || !paymentResponse.data) {
        throw new Error('Error creando preferencia de pago')
      }

      clearCart()
      window.location.href = paymentResponse.data.init_point

    } catch (error: any) {
      console.error('Checkout error:', error)
      toast.error(error.response?.data?.error || 'Error procesando el pago')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    router.push('/carrito')
    return null
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Finalizar Compra</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Dirección de Envío</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Calle"
                required
                className="border rounded-lg px-4 py-2"
                value={shippingAddress.street}
                onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
              />

              <input
                type="text"
                placeholder="Número"
                required
                className="border rounded-lg px-4 py-2"
                value={shippingAddress.number}
                onChange={(e) => setShippingAddress({ ...shippingAddress, number: e.target.value })}
              />

              <input
                type="text"
                placeholder="Piso (opcional)"
                className="border rounded-lg px-4 py-2"
                value={shippingAddress.floor}
                onChange={(e) => setShippingAddress({ ...shippingAddress, floor: e.target.value })}
              />

              <input
                type="text"
                placeholder="Depto (opcional)"
                className="border rounded-lg px-4 py-2"
                value={shippingAddress.apartment}
                onChange={(e) => setShippingAddress({ ...shippingAddress, apartment: e.target.value })}
              />

              <input
                type="text"
                placeholder="Ciudad"
                required
                className="border rounded-lg px-4 py-2"
                value={shippingAddress.city}
                onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
              />

              <input
                type="text"
                placeholder="Provincia"
                required
                className="border rounded-lg px-4 py-2"
                value={shippingAddress.state}
                onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
              />

              <input
                type="text"
                placeholder="Código Postal"
                required
                pattern="[0-9]{4}"
                className="border rounded-lg px-4 py-2"
                value={shippingAddress.zipCode}
                onChange={(e) => setShippingAddress({ ...shippingAddress, zipCode: e.target.value })}
              />
              <input
                type="text"
                placeholder="País"
                required
                className="border rounded-lg px-4 py-2"
                value={shippingAddress.country}
                onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
              />
            </div>

            <textarea
              placeholder="Referencia (opcional)"
              rows={3}
              className="border rounded-lg px-4 py-2 w-full mt-4"
              value={shippingAddress.reference}
              onChange={(e) => setShippingAddress({ ...shippingAddress, reference: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Procesando...' : 'Ir a Pagar'}
          </button>
        </form>

        <div>
          <div className="bg-gray-50 rounded-lg p-6 sticky top-20">
            <h2 className="text-xl font-bold mb-4">Resumen</h2>

            <div className="space-y-2">
              {items.map((item) => (
                <div key={`${item.product.id}-${item.variant?.sku}`} className="flex justify-between text-sm">
                  <span>
                    {item.product.name} x{item.quantity}
                  </span>
                  <span>${(item.product.price * item.quantity).toLocaleString('es-AR')}</span>
                </div>
              ))}
            </div>

            <div className="border-t mt-4 pt-4">
              <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span className="text-primary-600">${getTotal().toLocaleString('es-AR')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}