import axios from 'axios'
import type { ApiResponse, PageResponse, Product, Category, Order, AuthResponse, User } from '@/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ✅ Interceptor: leer token desde sessionStorage (Bug 1 fix)
api.interceptors.request.use((config) => {
  let token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null

  // Fallback: leer desde el store persistido en sessionStorage
  if (!token && typeof window !== 'undefined') {
    try {
      const authStorage = sessionStorage.getItem('auth-storage')
      if (authStorage) {
        const parsed = JSON.parse(authStorage)
        token = parsed.state?.token
      }
    } catch (e) { }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        // Limpiar sesión al recibir 401
        sessionStorage.removeItem('token')
        sessionStorage.removeItem('auth-storage')
        sessionStorage.removeItem('cart-storage')
      }
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  register: async (data: {
    email: string
    password: string
    firstName: string
    lastName: string
    phone?: string
  }) => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', data)
    return response.data
  },

  login: async (email: string, password: string) => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password })
    return response.data
  },
}

export const productAPI = {
  getAll: async (params?: {
    page?: number
    size?: number
    category?: string
    minPrice?: number
    maxPrice?: number
    search?: string
    includeInactive?: boolean
  }) => {
    const response = await api.get<ApiResponse<PageResponse<Product>>>('/products', { params })
    return response.data
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Product>>(`/products/${id}`)
    return response.data
  },

  getBySlug: async (slug: string) => {
    const response = await api.get<ApiResponse<Product>>(`/products/slug/${slug}`)
    return response.data
  },

  create: async (data: any) => {
    const response = await api.post<ApiResponse<Product>>('/products', data)
    return response.data
  },

  update: async (id: number, data: any) => {
    const response = await api.put<ApiResponse<Product>>(`/products/${id}`, data)
    return response.data
  },

  delete: async (id: number) => {
    const response = await api.delete<ApiResponse<void>>(`/products/${id}`)
    return response.data
  },

  toggleActive: async (id: number) => {
    const response = await api.patch<ApiResponse<Product>>(`/products/${id}/toggle-active`)
    return response.data
  }
}

export const categoryAPI = {
  getAll: async () => {
    const response = await api.get<ApiResponse<Category[]>>('/categories')
    return response.data
  },

  create: async (data: any) => {
    const response = await api.post<ApiResponse<Category>>('/categories', data)
    return response.data
  },

  update: async (id: number, data: any) => {
    const response = await api.put<ApiResponse<Category>>(`/categories/${id}`, data)
    return response.data
  },

  delete: async (id: number) => {
    const response = await api.delete<ApiResponse<void>>(`/categories/${id}`)
    return response.data
  },

  toggleActive: async (id: number) => {
    const response = await api.patch<ApiResponse<Category>>(`/categories/${id}/toggle-active`)
    return response.data
  }
}

export const orderAPI = {
  create: async (data: {
    items: Array<{
      productId: number
      quantity: number
      variant?: any
    }>
    shippingAddress: any
    notes?: string
  }) => {
    const response = await api.post<ApiResponse<Order>>('/orders', data)
    return response.data
  },

  getMyOrders: async () => {
    const response = await api.get<ApiResponse<Order[]>>('/orders/my-orders')
    return response.data
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Order>>(`/orders/${id}`)
    return response.data
  },

  getAll: async (params?: { page?: number, size?: number }) => {
    const response = await api.get<ApiResponse<PageResponse<Order>>>('/orders', { params })
    return response.data
  },

  updateStatus: async (id: number, status: string) => {
    const response = await api.patch<ApiResponse<Order>>(`/orders/${id}/status`, null, {
      params: { status }
    })
    return response.data
  }
}

export const userAPI = {
  getAll: async () => {
    const response = await api.get<ApiResponse<User[]>>('/admin/users')
    return response.data
  },

  toggleStatus: async (id: number) => {
    const response = await api.patch<ApiResponse<User>>(`/admin/users/${id}/toggle-status`)
    return response.data
  },

  changeRole: async (id: number, role: string) => {
    const response = await api.patch<ApiResponse<User>>(`/admin/users/${id}/role`, { role })
    return response.data
  }
}

export const paymentAPI = {
  createPreference: async (orderId: number) => {
    const response = await api.post<ApiResponse<{ init_point: string }>>('/payments/create-preference', null, {
      params: { orderId },
    })
    return response.data
  },
}

export const cartAPI = {
  getCart: async () => {
    const response = await api.get<ApiResponse<any>>('/cart')
    return response.data
  },
  addItem: async (productId: number, quantity: number, variantSku?: string) => {
    const response = await api.post<ApiResponse<any>>('/cart/add', { productId, quantity, variantSku })
    return response.data
  },
  removeItem: async (productId: number, variantSku?: string) => {
    const response = await api.post<ApiResponse<any>>('/cart/remove', null, { params: { productId, variantSku } })
    return response.data
  },
  updateQuantity: async (productId: number, quantity: number, variantSku?: string) => {
    const response = await api.post<ApiResponse<any>>('/cart/update', null, { params: { productId, quantity, variantSku } })
    return response.data
  },
  mergeCart: async (items: Array<{ productId: number, quantity: number, variantSku?: string }>) => {
    const response = await api.post<ApiResponse<any>>('/cart/merge', items)
    return response.data
  },
  clearCart: async () => {
    const response = await api.delete<ApiResponse<any>>('/cart')
    return response.data
  }
}

export const contentAPI = {
  getAll: async () => {
    const response = await api.get<ApiResponse<any[]>>('/content')
    return response.data
  },
  getByKey: async (key: string) => {
    const response = await api.get<ApiResponse<any>>(`/content/${key}`)
    return response.data
  },
  update: async (key: string, data: any) => {
    const response = await api.put<ApiResponse<any>>(`/content/admin/${key}`, data)
    return response.data
  },
  create: async (data: any) => {
    const response = await api.post<ApiResponse<any>>('/content/admin', data)
    return response.data
  },
  delete: async (key: string) => {
    const response = await api.delete<ApiResponse<void>>(`/content/admin/${key}`)
    return response.data
  },
}

export const shippingAPI = {
  getAll: async () => {
    const response = await api.get<ApiResponse<any[]>>('/shipping')
    return response.data
  },
  update: async (key: string, data: any) => {
    const response = await api.put<ApiResponse<any>>(`/shipping/admin/${key}`, data)
    return response.data
  },
  create: async (data: any) => {
    const response = await api.post<ApiResponse<any>>('/shipping/admin', data)
    return response.data
  },
}

export const contactAPI = {
  sendMessage: async (data: {
    name: string
    email: string
    subject: string
    message: string
  }) => {
    const response = await api.post<ApiResponse<{ success: boolean; message: string }>>('/contact', data)
    return response.data
  },
}

export const adminAPI = {
  getMetrics: async (lowStockThreshold?: number) => {
    const response = await api.get<ApiResponse<any>>('/admin/metrics', {
      params: { lowStockThreshold: lowStockThreshold || 10 }
    })
    return response.data
  },

  bulkPriceUpdate: async (percentage: number, category?: string) => {
    const response = await api.post<ApiResponse<any>>('/admin/products/bulk-price-update', {
      percentage,
      category: category || null
    })
    return response.data
  },

  // ✅ Bug 4: Subida real de imagen de logo al admin
  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post<ApiResponse<{ url: string; filename: string }>>(
      '/admin/upload/image',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    if (!response.data.success || !response.data.data) {
      throw new Error('Error al subir la imagen')
    }
    return response.data.data.url
  },
}

export default api