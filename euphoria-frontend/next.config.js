/** @type {import('next').NextConfig} */
const nextConfig = {
  // ✅ Standalone es OBLIGATORIO para Docker eficiente
  output: 'standalone',
  
  // ✅ Configuración de imágenes para Docker
  images: {
    // Desactivar optimización de imágenes externas (causa 404 en Docker)
    unoptimized: true,
    
    // Si querés optimización, descomentar esto:
    // remotePatterns: [
    //   {
    //     protocol: 'https',
    //     hostname: 'images.unsplash.com',
    //   },
    // ],
  },
  
  // ✅ Asegurar que Tailwind compile
  experimental: {
    // NO usar outputFileTracingRoot (obsoleto en Next.js 14)
  },
  
  // ✅ Optimizaciones
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  
  // ✅ Variables de entorno
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
    NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY: process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY || '',
  },
}

module.exports = nextConfig
