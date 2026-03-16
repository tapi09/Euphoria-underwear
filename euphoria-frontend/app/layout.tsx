import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageTransition from '@/components/PageTransition'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL('https://euphoria-underwear.com'),
  title: 'Euphoria Underwear | Lencería Femenina Premium',
  description: 'Descubrí la mejor lencería femenina en Argentina. Conjuntos, bombachas, corpiños y más. Envíos a todo el país.',
  keywords: 'lencería, ropa interior femenina, conjuntos, bombachas, corpiños, bikinis, argentina',
  authors: [{ name: 'Euphoria Underwear' }],
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    url: 'https://euphoria-underwear.com',
    siteName: 'Euphoria Underwear',
    title: 'Euphoria Underwear | Lencería Femenina Premium',
    description: 'Descubrí la mejor lencería femenina en Argentina',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Euphoria Underwear',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Euphoria Underwear | Lencería Femenina Premium',
    description: 'Descubrí la mejor lencería femenina en Argentina',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: '12px',
              padding: '12px 16px',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
          }}
        />
        <Navbar />
        <PageTransition>
          <main className="min-h-screen">{children}</main>
        </PageTransition>
        <Footer />
      </body>
    </html>
  )
}
