import axios from 'axios'
import type { ApiResponse, PageResponse, Product, Category, Order, AuthResponse } from '@/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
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
}

export const categoryAPI = {
  getAll: async () => {
    const response = await api.get<ApiResponse<Category[]>>('/categories')
    return response.data
  },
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
}

export const paymentAPI = {
  createPreference: async (orderId: number) => {
    const response = await api.post<ApiResponse<{ init_point: string }>>('/payments/create-preference', null, {
      params: { orderId },
    })
    return response.data
  },
}

export default api