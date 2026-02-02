'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/useAuthStore'
import { toast } from 'react-hot-toast'
import api from '@/lib/api'
import Link from 'next/link'

interface User {
    id: number
    email: string
    firstName: string
    lastName: string
    phone?: string
    role: string
    active: boolean
    createdAt: string
}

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
            // ⚠️ NOTA: Este endpoint debe crearse en el backend
            const response = await api.get('/admin/users')
            if (response.data.success && response.data.data) {
                setUsers(response.data.data)
            }
        } catch (error: any) {
            // Fallback: usar mock data para demostración
            setUsers([])
            toast.error('Endpoint /admin/users no implementado aún')
        } finally {
            setLoading(false)
        }
    }

    const toggleUserStatus = async (userId: number, currentStatus: boolean) => {
        try {
            // ⚠️ NOTA: Este endpoint debe crearse en el backend
            await api.patch(`/admin/users/${userId}/toggle-status`)
            toast.success(`Usuario ${currentStatus ? 'desactivado' : 'activado'} correctamente`)
            fetchUsers()
        } catch (error: any) {
            toast.error('Endpoint no implementado aún')
        }
    }

    const changeUserRole = async (userId: number, newRole: string) => {
        try {
            // ⚠️ NOTA: Este endpoint debe crearse en el backend
            await api.patch(`/admin/users/${userId}/role`, { role: newRole })
            toast.success('Rol actualizado correctamente')
            fetchUsers()
        } catch (error: any) {
            toast.error('Endpoint no implementado aún')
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
                    <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
                    <p className="text-gray-600 mt-1">Administrá los usuarios del sistema</p>
                </div>
                <Link
                    href="/admin"
                    className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 font-semibold"
                >
                    ← Volver
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Total Usuarios</div>
                    <div className="text-2xl font-bold text-gray-900">{users.length}</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border">
                    <div className="text-sm text-gray-500 mb-1">Administradores</div>
                    <div className="text-2xl font-bold text-purple-600">
                        {users.filter(u => u.role === 'ADMIN').length}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border">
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
                    <p className="text-sm text-yellow-600 mt-4">
                        ⚠️ Nota: El endpoint /admin/users debe implementarse en el backend
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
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
                                    <tr key={usr.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                                                    <span className="text-primary-700 font-semibold">
                                                        {usr.firstName[0]}
                                                        {usr.lastName[0]}
                                                    </span>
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
                                            <div className="text-sm text-gray-900">{usr.phone || 'N/A'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${usr.role === 'ADMIN'
                                                    ? 'bg-purple-100 text-purple-800'
                                                    : 'bg-blue-100 text-blue-800'
                                                    }`}
                                            >
                                                {usr.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${usr.active
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                    }`}
                                            >
                                                {usr.active ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(usr.createdAt).toLocaleDateString('es-AR')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => setSelectedUser(usr)}
                                                className="text-primary-600 hover:text-primary-900 mr-4"
                                            >
                                                Editar
                                            </button>
                                            {usr.id !== user.id && (
                                                <button
                                                    onClick={() => toggleUserStatus(usr.id, usr.active)}
                                                    className={`${usr.active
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
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-bold mb-4">Editar Usuario</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-600 mb-2">Nombre</p>
                                <p className="font-medium">
                                    {selectedUser.firstName} {selectedUser.lastName}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 mb-2">Email</p>
                                <p className="font-medium">{selectedUser.email}</p>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600 mb-2">Rol</label>
                                <select
                                    className="w-full border rounded-lg px-4 py-2"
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
                                    <p className="text-xs text-yellow-600 mt-1">
                                        No podés cambiar tu propio rol
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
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
