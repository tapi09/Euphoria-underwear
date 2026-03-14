'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'react-hot-toast'
import { authAPI } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const setAuth = useAuthStore((state) => state.setAuth)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await authAPI.login(email, password)

      if (response.success && response.data) {
        // ✅ Logs solo en desarrollo
        if (process.env.NODE_ENV === 'development') {
          console.log('✅ Login exitoso')
          console.log('👤 Usuario:', response.data.email)
          console.log('🎭 Rol:', response.data.role)
          // NO loguear el token completo (sensible)
        }

        // Guardar en store
        setAuth(
          {
            id: response.data.userId,
            email: response.data.email,
            firstName: response.data.firstName,
            lastName: response.data.lastName,
            role: response.data.role,
            active: true,
          },
          response.data.token
        )

        // Mensaje de bienvenida personalizado
        const welcomeMessage = response.data.role === 'ADMIN'
          ? `¡Bienvenido Admin ${response.data.firstName}! 👑`
          : `¡Hola ${response.data.firstName}! 👋`

        toast.success(welcomeMessage, {
          duration: 4000,
          style: {
            background: '#10B981',
            color: '#fff',
            fontWeight: 'bold',
          },
        })

        // Redirección según rol
        const redirect = searchParams.get('redirect')
        const isAdmin = response.data.role === 'ADMIN'

        setTimeout(() => {
          if (redirect) {
            console.log('🔀 Redirigiendo a:', redirect)
            router.push(redirect)
          } else if (isAdmin) {
            router.push('/admin')
          } else {
            router.push('/')
          }
        }, 500)
      } else {
        if (process.env.NODE_ENV === 'development') {
          console.error('❌ Response success es false:', response)
        }
        toast.error('Error en la respuesta del servidor')
      }
    } catch (error: any) {
      // ✅ Logs solo en desarrollo
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Error de login:', error.response?.data?.message || error.message)
      }

      const errorMessage = error.response?.data?.error
        || error.response?.data?.message
        || 'Error al iniciar sesión. Verificá tus credenciales.'

      toast.error(errorMessage, {
        duration: 5000,
        style: {
          background: '#EF4444',
          color: '#fff',
        },
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold mb-6 text-center">Iniciar Sesión</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              required
              className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:border-transparent"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Contraseña</label>
            <input
              type="password"
              required
              className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:border-transparent"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Ingresando...
              </span>
            ) : (
              'Iniciar Sesión'
            )}
          </button>
        </form>

        {/* Test Credentials Helper - Only in Development */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <p className="text-sm font-semibold text-yellow-700 mb-2">🧪 Credenciales de prueba (DESARROLLO):</p>
            <div className="space-y-1 text-sm text-yellow-600">
              <p>Contactá al equipo de desarrollo para credenciales de testing</p>
            </div>
          </div>
        )}

        <p className="text-center mt-6 text-gray-600">
          ¿No tenés cuenta?{' '}
          <Link href="/registro" className="text-primary-600 hover:underline font-medium">
            Registrate
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function LoginClient() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-12 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}