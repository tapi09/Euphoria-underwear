'use client'

import Link from 'next/link'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useCartStore } from '@/store/useCartStore'
import { useAuthStore } from '@/store/useAuthStore'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const infoTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const infoRef = useRef<HTMLDivElement>(null)

  const { user, logout, isAuthenticated, _hasHydrated } = useAuthStore()
  const itemCount = useCartStore((state) => state.getItemCount())

  useEffect(() => {
    setMounted(true)
  }, [])

  // Close info dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (infoRef.current && !infoRef.current.contains(event.target as Node)) {
        setInfoOpen(false)
      }
    }
    if (infoOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [infoOpen])

  const handleInfoEnter = useCallback(() => {
    if (infoTimeoutRef.current) {
      clearTimeout(infoTimeoutRef.current)
      infoTimeoutRef.current = null
    }
    setInfoOpen(true)
  }, [])

  const handleInfoLeave = useCallback(() => {
    infoTimeoutRef.current = setTimeout(() => {
      setInfoOpen(false)
    }, 200)
  }, [])

  const handleInfoClick = useCallback(() => {
    setInfoOpen((prev) => !prev)
  }, [])

  const showFullMenu = mounted && _hasHydrated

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

            {/* Dropdown — Información */}
            <div
              ref={infoRef}
              className="relative"
              onMouseEnter={handleInfoEnter}
              onMouseLeave={handleInfoLeave}
            >
              <button
                onClick={handleInfoClick}
                className="text-gray-700 hover:text-primary-600 transition-colors flex items-center gap-1"
              >
                Información
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${infoOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {infoOpen && (
                <div
                  className="absolute left-0 bg-white shadow-lg rounded-lg mt-2 py-2 w-56 z-50 border border-gray-100"
                  onMouseEnter={handleInfoEnter}
                  onMouseLeave={handleInfoLeave}
                >
                  <Link
                    href="/envios"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors"
                    onClick={() => setInfoOpen(false)}
                  >
                    📦 Envíos
                  </Link>
                  <Link
                    href="/cambios-devoluciones"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors"
                    onClick={() => setInfoOpen(false)}
                  >
                    🔄 Cambios y Devoluciones
                  </Link>
                  <Link
                    href="/nosotros"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors"
                    onClick={() => setInfoOpen(false)}
                  >
                    ℹ️ Nosotros
                  </Link>
                  <Link
                    href="/contacto"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors"
                    onClick={() => setInfoOpen(false)}
                  >
                    ✉️ Contacto
                  </Link>
                </div>
              )}
            </div>

            {showFullMenu && isAuthenticated() ? (
              <>
                {/* Welcome badge */}
                <div className="flex items-center gap-3 px-3 py-2 bg-primary-50 rounded-lg">
                  <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </div>
                  <div className="text-sm">
                    <p className="text-gray-500">Hola,</p>
                    <p className="font-semibold text-gray-900">{user?.firstName}</p>
                  </div>
                </div>

                {user?.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-semibold flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Panel Admin
                  </Link>
                )}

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
            ) : showFullMenu ? (
              <Link
                href="/login"
                className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-semibold"
              >
                Iniciar Sesión
              </Link>
            ) : (
              <div className="w-24 h-8 bg-gray-100 animate-pulse rounded"></div>
            )}

            <Link href="/carrito" className="relative">
              <svg className="w-6 h-6 text-gray-700 hover:text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {mounted && itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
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
          <div className="md:hidden pb-4 border-t">
            {showFullMenu && isAuthenticated() && user && (
              <div className="py-3 px-4 bg-primary-50 rounded-lg my-3 flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </div>
                <div>
                  <p className="text-sm text-gray-500">Hola,</p>
                  <p className="font-semibold text-gray-900">{user.firstName} {user.lastName}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
            )}

            <Link href="/productos" className="block py-2 text-gray-700" onClick={() => setIsOpen(false)}>
              Productos
            </Link>
            <Link href="/categorias" className="block py-2 text-gray-700" onClick={() => setIsOpen(false)}>
              Categorías
            </Link>
            <Link href="/envios" className="block py-2 text-gray-700" onClick={() => setIsOpen(false)}>
              📦 Envíos
            </Link>
            <Link href="/cambios-devoluciones" className="block py-2 text-gray-700" onClick={() => setIsOpen(false)}>
              🔄 Cambios y Devoluciones
            </Link>
            <Link href="/nosotros" className="block py-2 text-gray-700" onClick={() => setIsOpen(false)}>
              Nosotros
            </Link>
            <Link href="/contacto" className="block py-2 text-gray-700" onClick={() => setIsOpen(false)}>
              Contacto
            </Link>

            {showFullMenu && isAuthenticated() ? (
              <>
                {user?.role === 'ADMIN' && (
                  <Link href="/admin" className="block py-2 text-primary-600 font-semibold" onClick={() => setIsOpen(false)}>
                    ⚙️ Panel Admin
                  </Link>
                )}
                <Link href="/mis-pedidos" className="block py-2 text-gray-700" onClick={() => setIsOpen(false)}>
                  Mis Pedidos
                </Link>
                <button onClick={() => { logout(); setIsOpen(false); }} className="block py-2 text-gray-700 w-full text-left">
                  Cerrar Sesión
                </button>
              </>
            ) : showFullMenu && (
              <Link href="/login" className="block py-2 text-gray-700" onClick={() => setIsOpen(false)}>
                Iniciar Sesión
              </Link>
            )}

            <Link href="/carrito" className="block py-2 text-gray-700" onClick={() => setIsOpen(false)}>
              Carrito ({itemCount})
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}