'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useCartStore } from '@/store/useCartStore'
import { useAuthStore } from '@/store/useAuthStore'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const itemCount = useCartStore((state) => state.getItemCount())
  const { user, logout, isAuthenticated } = useAuthStore()

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="text-2xl font-bold text-primary-600">
            Euphoria
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/productos" className="text-gray-700 hover:text-primary-600 transition-colors">
              Productos
            </Link>
            <Link href="/categorias" className="text-gray-700 hover:text-primary-600 transition-colors">
              Categorías
            </Link>

            {isAuthenticated() ? (
              <>
                <Link href="/mis-pedidos" className="text-gray-700 hover:text-primary-600 transition-colors">
                  Mis Pedidos
                </Link>
                <button
                  onClick={logout}
                  className="text-gray-700 hover:text-primary-600 transition-colors"
                >
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <Link href="/login" className="text-gray-700 hover:text-primary-600 transition-colors">
                Iniciar Sesión
              </Link>
            )}

            <Link href="/carrito" className="relative">
              <svg className="w-6 h-6 text-gray-700 hover:text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4">
            <Link href="/productos" className="block py-2 text-gray-700">
              Productos
            </Link>
            <Link href="/categorias" className="block py-2 text-gray-700">
              Categorías
            </Link>
            {isAuthenticated() ? (
              <>
                <Link href="/mis-pedidos" className="block py-2 text-gray-700">
                  Mis Pedidos
                </Link>
                <button onClick={logout} className="block py-2 text-gray-700 w-full text-left">
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <Link href="/login" className="block py-2 text-gray-700">
                Iniciar Sesión
              </Link>
            )}
            <Link href="/carrito" className="block py-2 text-gray-700">
              Carrito ({itemCount})
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}