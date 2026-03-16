import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAuthStore } from '@/store/useAuthStore'
import type { User } from '@/types'

// Mock del cart store
vi.mock('@/store/useCartStore', () => ({
  useCartStore: {
    getState: vi.fn(() => ({
      clearCart: vi.fn(),
      setUserId: vi.fn(),
    })),
  },
}))

const createMockUser = (overrides = {}): User => ({
  id: 1,
  email: 'test@example.com',
  firstName: 'John',
  lastName: 'Doe',
  role: 'USER',
  active: true,
  ...overrides,
})

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, token: null, _hasHydrated: true })
  })

  describe('setAuth', () => {
    it('debería establecer el usuario y token', () => {
      const user = createMockUser()
      const token = 'test-token-123'

      useAuthStore.getState().setAuth(user, token)

      expect(useAuthStore.getState().user).toEqual(user)
      expect(useAuthStore.getState().token).toBe(token)
    })

    it('debería establecer el rol de admin correctamente', () => {
      const adminUser = createMockUser({ role: 'ADMIN' })

      useAuthStore.getState().setAuth(adminUser, 'token')

      expect(useAuthStore.getState().isAdmin()).toBe(true)
    })

    it('debería establecer el rol de usuario regular correctamente', () => {
      const regularUser = createMockUser({ role: 'USER' })

      useAuthStore.getState().setAuth(regularUser, 'token')

      expect(useAuthStore.getState().isAdmin()).toBe(false)
    })
  })

  describe('isAuthenticated', () => {
    it('debería retornar false cuando no hay token', () => {
      expect(useAuthStore.getState().isAuthenticated()).toBe(false)
    })

    it('debería retornar true cuando hay token', () => {
      useAuthStore.getState().setAuth(createMockUser(), 'some-token')

      expect(useAuthStore.getState().isAuthenticated()).toBe(true)
    })

    it('debería retornar false con token vacío', () => {
      useAuthStore.getState().setAuth(createMockUser(), '')

      expect(useAuthStore.getState().isAuthenticated()).toBe(false)
    })
  })

  describe('isAdmin', () => {
    it('debería retornar false cuando no hay usuario', () => {
      expect(useAuthStore.getState().isAdmin()).toBe(false)
    })

    it('debería retornar true cuando el rol es ADMIN', () => {
      useAuthStore.getState().setAuth(createMockUser({ role: 'ADMIN' }), 'token')

      expect(useAuthStore.getState().isAdmin()).toBe(true)
    })

    it('debería retornar false cuando el rol es USER', () => {
      useAuthStore.getState().setAuth(createMockUser({ role: 'USER' }), 'token')

      expect(useAuthStore.getState().isAdmin()).toBe(false)
    })

    it('debería retornar false si no está hidratado', () => {
      useAuthStore.setState({ _hasHydrated: false })
      useAuthStore.getState().setAuth(createMockUser({ role: 'ADMIN' }), 'token')

      expect(useAuthStore.getState().isAdmin()).toBe(false)
    })
  })

  describe('logout', () => {
    it('debería limpiar usuario y token', () => {
      useAuthStore.getState().setAuth(createMockUser(), 'token')
      useAuthStore.getState().logout()

      expect(useAuthStore.getState().user).toBeNull()
      expect(useAuthStore.getState().token).toBeNull()
    })

    it('debería retornar false para isAuthenticated después del logout', () => {
      useAuthStore.getState().setAuth(createMockUser(), 'token')
      useAuthStore.getState().logout()

      expect(useAuthStore.getState().isAuthenticated()).toBe(false)
    })
  })

  describe('isReady', () => {
    it('debería retornar el estado de hidratación', () => {
      useAuthStore.setState({ _hasHydrated: true })
      expect(useAuthStore.getState().isReady()).toBe(true)

      useAuthStore.setState({ _hasHydrated: false })
      expect(useAuthStore.getState().isReady()).toBe(false)
    })
  })
})
