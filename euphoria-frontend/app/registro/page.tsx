'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'react-hot-toast'
import { authAPI } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { validatePassword, getPasswordStrength, STRENGTH_COLORS } from '@/lib/passwordValidator'

export default function RegisterPage() {
  const router = useRouter()
  const setAuth = useAuthStore((state) => state.setAuth)

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
  })
  const [loading, setLoading] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState<string[]>([])
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'fair' | 'good' | 'strong'>('weak')

  const handlePasswordChange = (value: string) => {
    setFormData({ ...formData, password: value })

    const validation = validatePassword(value)
    setPasswordErrors(validation.errors)
    setPasswordStrength(getPasswordStrength(value))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validar contraseña
    const validation = validatePassword(formData.password)
    if (!validation.isValid) {
      toast.error('Contraseña no cumple los requisitos')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }

    setLoading(true)

    try {
      const response = await authAPI.register({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
      })

      if (response.success && response.data) {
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

        toast.success('Registro exitoso')
        router.push('/')
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.error
        || error.response?.data?.message
        || 'Error al registrarse'
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold mb-6 text-center">Crear Cuenta</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Nombre</label>
            <input
              type="text"
              required
              className="w-full border rounded-lg px-4 py-2"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Apellido</label>
            <input
              type="text"
              required
              className="w-full border rounded-lg px-4 py-2"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              required
              className="w-full border rounded-lg px-4 py-2"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Teléfono (opcional)</label>
            <input
              type="tel"
              className="w-full border rounded-lg px-4 py-2"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Contraseña</label>
            <input
              type="password"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:border-transparent"
              value={formData.password}
              onChange={(e) => handlePasswordChange(e.target.value)}
            />

            {/* Password Strength Indicator */}
            {formData.password && (
              <div className="mt-3 space-y-2">
                {/* Strength Bar */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${STRENGTH_COLORS[passwordStrength]}`}
                      style={{
                        width: passwordStrength === 'weak' ? '25%' :
                          passwordStrength === 'fair' ? '50%' :
                            passwordStrength === 'good' ? '75%' : '100%'
                      }}
                    />
                  </div>
                  <span className="text-xs font-semibold capitalize text-gray-600">
                    {passwordStrength === 'weak' ? 'Débil' :
                      passwordStrength === 'fair' ? 'Regular' :
                        passwordStrength === 'good' ? 'Buena' : 'Fuerte'}
                  </span>
                </div>

                {/* Error Messages */}
                {passwordErrors.length > 0 && (
                  <div className="text-xs space-y-1">
                    {passwordErrors.map((error, idx) => (
                      <p key={idx} className="text-red-600 flex items-center gap-1">
                        <span>✗</span> {error}
                      </p>
                    ))}
                  </div>
                )}

                {/* Requirements Met */}
                {passwordErrors.length === 0 && formData.password && (
                  <p className="text-xs text-green-600 flex items-center gap-1">
                    <span>✓</span> Contraseña válida
                  </p>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Confirmar Contraseña</label>
            <input
              type="password"
              required
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:border-transparent ${formData.confirmPassword && formData.password !== formData.confirmPassword
                  ? 'border-red-500 focus:ring-red-600'
                  : 'border-gray-300 focus:ring-primary-600'
                }`}
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            />
            {formData.confirmPassword && formData.password !== formData.confirmPassword && (
              <p className="text-xs text-red-600 mt-1">Las contraseñas no coinciden</p>
            )}
            {formData.confirmPassword && formData.password === formData.confirmPassword && (
              <p className="text-xs text-green-600 mt-1">Las contraseñas coinciden</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Cargando...' : 'Registrarse'}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          ¿Ya tenés cuenta?{' '}
          <Link href="/login" className="text-primary-600 hover:underline">
            Iniciá sesión
          </Link>
        </p>
      </div>
    </div>
  )
}