/** @type {import('next').NextConfig} */
const nextConfig = {
  // ✅ IMPORTANTE: Habilitar modo standalone para Docker
  output: 'standalone',
  
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '**.cloudinary.com',
      },
    ],
    // Optimización de imágenes
    formats: ['image/webp'],
  },
  
  // Variables de entorno públicas
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
    NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY: process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY || '',
  },
  
  // Optimizaciones
  compress: true,
  poweredByHeader: false,
  
  // React strict mode
  reactStrictMode: true,
}

module.exports = nextConfig