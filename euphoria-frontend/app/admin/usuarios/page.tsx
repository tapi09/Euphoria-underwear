'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/useAuthStore'
import { toast } from 'react-hot-toast'
import { userAPI } from '@/lib/api'
import Link from 'next/link'
import type { User } from '@/types'

export default function AdminUsersPage() {
    const { user, isAuthenticated, isAdmin, _hasHydrated } = useAuthStore()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedUser, setSelectedUser] = useState<User | null>(null)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (mounted && _hasHydrated) {
            if (!isAuthenticated()) {
                router.push('/login?redirect=/admin/usuarios')
            } else if (!isAdmin()) {
                router.push('/')
            }
        }
    }, [mounted, _hasHydrated, isAuthenticated, isAdmin, router])

    useEffect(() => {
        if (mounted && _hasHydrated && isAdmin()) {
            fetchUsers()
        }
    }, [mounted, _hasHydrated, isAdmin])

    const fetchUsers = async () => {
        try {
            setLoading(true)
            const response = await userAPI.getAll()
            if (response.success && Array.isArray(response.data)) {
                setUsers(response.data)
            }
        } catch (error: any) {
            console.error('Error fetching users:', error)
            toast.error('Error al cargar usuarios')
        } finally {
            setLoading(false)
        }
    }

    const toggleUserStatus = async (userId: number, currentStatus: boolean) => {
        try {
            await userAPI.toggleStatus(userId)
            toast.success(`Usuario ${currentStatus ? 'desactivado' : 'activado'} correctamente`)
            fetchUsers()
        } catch (error: any) {
            console.error('Error toggling status:', error)
            toast.error(error.response?.data?.error || 'Error al cambiar estado')
        }
    }

    const changeUserRole = async (userId: number, newRole: string) => {
        try {
            await userAPI.changeRole(userId, newRole)
            toast.success('Rol actualizado correctamente')
            fetchUsers()
            setSelectedUser(null)
        } catch (error: any) {
            console.error('Error changing role:', error)
            toast.error(error.response?.data?.error || 'Error al cambiar rol')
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
                    <h1 className="text-3xl font-bold text-gray-900">Gestión de Usuarios</h1>
                    <p className="text-gray-600 mt-1">Administrá los usuarios del sistema</p>
                </div>
                <Link
                    href="/admin"
                    className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 font-semibold transition-colors"
                >
                    ← Volver
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-sm text-gray-500 mb-1">Total Usuarios</div>
                    <div className="text-2xl font-bold text-gray-900">{users.length}</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-sm text-gray-500 mb-1">Administradores</div>
                    <div className="text-2xl font-bold text-purple-600">
                        {users.filter(u => u.role === 'ADMIN').length}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-sm text-gray-500 mb-1">Usuarios Activos</div>
                    <div className="text-2xl font-bold text-green-600">
                        {users.filter(u => u.active).length}
                    </div>
                </div>
            </div>

            {/* Users Table */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : users.length === 0 ? (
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
                            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 01-9-3.833M18.75 11.25a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                        />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No hay usuarios registrados</h3>
                    <p className="text-gray-500">Los usuarios registrados aparecerán aquí.</p>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Usuario
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Email
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Teléfono
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Rol
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Estado
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Registro
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {users.map((usr) => (
                                    <tr key={usr.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold shrink-0">
                                                    {usr.firstName?.[0]}{usr.lastName?.[0]}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {usr.firstName} {usr.lastName}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{usr.email}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{usr.phone || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${usr.role === 'ADMIN'
                                                    ? 'bg-purple-100 text-purple-800'
                                                    : 'bg-blue-100 text-blue-800'
                                                    }`}
                                            >
                                                {usr.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${usr.active
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                    }`}
                                            >
                                                {usr.active ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {usr.createdAt ? new Date(usr.createdAt).toLocaleDateString('es-AR') : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => setSelectedUser(usr)}
                                                className="text-primary-600 hover:text-primary-900 mr-4 font-medium"
                                            >
                                                Editar Rol
                                            </button>
                                            {usr.id !== user.id && (
                                                <button
                                                    onClick={() => toggleUserStatus(usr.id, usr.active)}
                                                    className={`font-medium ${usr.active
                                                        ? 'text-red-600 hover:text-red-900'
                                                        : 'text-green-600 hover:text-green-900'
                                                        }`}
                                                >
                                                    {usr.active ? 'Desactivar' : 'Activar'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {selectedUser && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-lg p-6 max-w-md w-full border border-gray-100">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">Editar Usuario</h3>
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Usuario</p>
                                <p className="font-medium text-gray-900">
                                    {selectedUser.firstName} {selectedUser.lastName}
                                </p>
                                <p className="text-sm text-gray-600">{selectedUser.email}</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Rol del Sistema</label>
                                <select
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none transition-shadow"
                                    value={selectedUser.role}
                                    onChange={(e) =>
                                        changeUserRole(selectedUser.id, e.target.value)
                                    }
                                    disabled={selectedUser.id === user.id}
                                >
                                    <option value="USER">Usuario</option>
                                    <option value="ADMIN">Administrador</option>
                                </select>
                                {selectedUser.id === user.id && (
                                    <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                        </svg>
                                        No podés cambiar tu propio rol por seguridad.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={() => changeUserRole(selectedUser.id, selectedUser.role === 'ADMIN' ? 'USER' : 'ADMIN')} // Quick toggle or save? Logic in select onChange currently calls API directly
                                className="hidden"
                            >
                                Guardar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
