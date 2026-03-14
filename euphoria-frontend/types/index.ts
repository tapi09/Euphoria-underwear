export interface Product {
  id: number
  name: string
  slug: string
  description: string
  price: number
  category: string
  mainImage: string
  images: string[]
  variants: ProductVariant[]
  stock: number
  active: boolean
  metaTitle?: string
  metaDescription?: string
  createdAt: string
}

export interface ProductVariant {
  size: string
  color: string
  stock: number
  sku: string
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string
  imageUrl: string
  active: boolean
}

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  role: string
  active: boolean
  phone?: string
  createdAt?: string
}

export interface AuthResponse {
  token: string
  type: string
  userId: number
  email: string
  firstName: string
  lastName: string
  role: string
}

export interface CartItem {
  product: Product
  quantity: number
  variant?: ProductVariant
}

export interface ShippingAddress {
  street: string
  number: string
  floor?: string
  apartment?: string
  city: string
  state: string
  zipCode: string
  country: string
  reference?: string
}

export interface Order {
  id: number
  userId: number
  userEmail: string
  items: OrderItem[]
  status: string
  total: number
  shippingAddress: ShippingAddress
  mercadopagoId?: string
  paymentType?: string
  paymentStatus?: string
  trackingNumber?: string
  createdAt: string
}

export interface OrderItem {
  id: number
  productId: number
  productName: string
  productImage: string
  quantity: number
  price: number
  variant?: ProductVariant
}

export interface ApiResponse<T> {
  success: boolean
  message?: string
  data?: T
  error?: string
  timestamp: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}